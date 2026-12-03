const { AIChatHistory, AISafetyLog } = require('../models');
const { getAIProvider, hasRegisteredProvider, MockAIProvider } = require('./aiProvider');
const aiCache = require('./aiCacheService');
const aiGuardrailService = require('./aiGuardrailService');
const logger = require('../utils/logger');

const defaultFallbackProvider = new MockAIProvider();

const isProduction = () => process.env.NODE_ENV === 'production';
const invalidAIResponseError = () => new Error('AI provider returned an invalid response');

/**
 * Execute an AI task against the active provider abstraction (DIP + LSP).
 * Both Mock and LLM providers satisfy `generate(task, payload)`.
 */
const executeAITask = async (task, payload, fallbackProvider = defaultFallbackProvider) => {
  const configuredName = process.env.AI_PROVIDER;
  const provider = getAIProvider(configuredName);

  if (isProduction() && (configuredName !== 'openai' || !process.env.AI_API_KEY)) {
    throw new Error('AI provider is not configured');
  }

  if (configuredName === 'openai') {
    if (!process.env.AI_API_KEY) {
      throw new Error('AI provider is not configured');
    }

    try {
      return await provider.generate(task, payload);
    } catch (error) {
      if (error && error.message && error.message.includes('invalid JSON')) throw error;
      if (isProduction()) throw error;
      if (error && (error.status === 429 || error.status === 401 || !error.status)) {
        logger.warn(
        { err: error.message, status: error.status },
        '[AI] provider failed, using development mock fallback'
      );
        return fallbackProvider.generate(task, payload);
      }
      throw error;
    }
  }

  if (configuredName && !hasRegisteredProvider(configuredName)) {
    throw new Error('AI provider is not configured');
  }

  return provider.generate(task, payload);
};

/**
 * Extract an array payload regardless of nested wrapper keys returned by LLMs.
 */
const extractList = (raw, keys = ['plan', 'tasks', 'questions']) => {
  const seen = new Set();
  const stack = [raw];
  while (stack.length) {
    const current = stack.pop();
    if (Array.isArray(current)) return current;
    if (!current || typeof current !== 'object' || seen.has(current)) continue;
    seen.add(current);
    for (const key of keys) {
      if (Array.isArray(current[key])) return current[key];
    }
    for (const value of Object.values(current)) {
      if (value && typeof value === 'object') stack.push(value);
    }
  }
  return [];
};

/**
 * Translate internal provider exceptions into safe HTTP status codes & messages
 * without logging sensitive credentials.
 */
const classifyAIError = (error) => {
  const message = typeof error?.message === 'string' ? error.message : '';
  const status = Number.isInteger(error?.status) ? error.status : undefined;
  const providerCode = typeof error?.providerCode === 'string' ? error.providerCode : undefined;
  const providerType = typeof error?.providerType === 'string' ? error.providerType : undefined;

  logger.error(
    { status, providerCode, providerType },
    '[AI Error] provider request failed'
  );

  if (/not configured/i.test(message)) return { statusCode: 503, message: 'AI provider is not configured' };
  if (/invalid response/i.test(message)) return { statusCode: 502, message: 'AI service returned an invalid response. Please try again.' };
  if (/invalid JSON/i.test(message)) return { statusCode: 500, message: 'AI request could not be completed' };
  if (/provider/i.test(message) || status === 401 || status === 429 || providerCode || providerType) {
    return { statusCode: 503, message: 'AI service is temporarily unavailable. Please try again.' };
  }
  return { statusCode: 500, message: 'AI request could not be completed' };
};

const isValidDoubtAnswer = (answer) => Boolean(
  answer
  && typeof answer.explanation === 'string'
  && answer.explanation.trim()
  && Array.isArray(answer.steps)
  && !answer.steps.some((step) => typeof step !== 'string')
  && typeof answer.summary === 'string'
  && answer.summary.trim()
);

/**
 * Resolve a student's doubt through guardrails, cache, conversation context,
 * active AI provider, and history persistence.
 */
const resolveStudentDoubt = async ({
  userId,
  rawQuestion,
  conversationId,
  depth = 'quick',
  includeMetadata = false,
  hasConversationId = false,
  fallbackProvider = defaultFallbackProvider
}) => {
  // 1. Safety Guardrail Evaluation (Input Protection)
  const guardResult = aiGuardrailService.evaluateInput(rawQuestion);
  if (!guardResult.safe) {
    try {
      await AISafetyLog.create({
        userId: userId || null,
        conversationId,
        inputSnippet: rawQuestion.slice(0, 500),
        violationCategory: guardResult.category,
        severity: guardResult.severity || 'medium',
        blocked: true,
        actionTaken: 'BLOCKED_AND_REDIRECTED',
        metadata: JSON.stringify({ reason: guardResult.reason })
      });
    } catch (logErr) {
      logger.error({ err: logErr.message }, '[AISafetyLog] error creating log:');
    }

    const safeData = {
      ...guardResult.safeResponse,
      isGuardrailTriggered: true,
      violationCategory: guardResult.category,
      guardrailReason: guardResult.reason,
      conversationId,
      depth
    };

    try {
      await AIChatHistory.create({
        userId,
        conversationId,
        question: rawQuestion,
        answer: JSON.stringify(safeData)
      });
    } catch (histErr) {
      logger.error({ err: histErr.message }, '[AIChatHistory] error saving safe response:');
    }

    return { message: 'Safety Guardrail Active', data: safeData };
  }

  const question = guardResult.cleanText || rawQuestion;

  // 2. Check AI Cache Memory
  const cachedAnswer = await aiCache.get(question, depth);
  if (cachedAnswer) {
    await AIChatHistory.create({
      userId,
      conversationId,
      question,
      answer: JSON.stringify(cachedAnswer)
    });
    const responseData = { ...cachedAnswer };
    if (includeMetadata) {
      responseData.conversationId = conversationId;
      responseData.depth = depth;
    }
    return { message: 'AI answer generated (from cache)', data: responseData };
  }

  // 3. Retrieve multi-turn conversation memory (last 6 turns)
  let conversationContext = [];
  if (hasConversationId) {
    const historyRows = await AIChatHistory.findAll({
      where: { userId, conversationId },
      order: [['createdAt', 'DESC']],
      limit: 6
    });
    conversationContext = historyRows.reverse().map((row) => {
      let ansObj = {};
      try { ansObj = JSON.parse(row.answer); } catch { ansObj = { summary: row.answer }; }
      return { question: row.question, answer: ansObj.explanation || ansObj.summary || '' };
    });
  }

  const answerRequirements = depth === 'deep'
    ? 'Provide an IN-DEPTH academic masterclass. Include: 1) Physical / Real-world Intuition & Analogy, 2) Formal Scientific / Mathematical Definition & Derivations, 3) Step-by-Step Solved Exemplar, 4) Common Exam Pitfalls & Misconceptions to avoid. Return JSON with explanation (string), steps (array of strings covering the derivation/steps), and summary (string with key formulas/takeaways).'
    : 'Answer accurately in simple Hindi or English, matching the question language. Use short, clear steps and an age-appropriate example when useful. Return JSON with explanation (string), steps (array of strings), and summary (string).';

  if (!process.env.AI_API_KEY || process.env.AI_PROVIDER !== 'openai') {
    throw new Error('AI provider is not configured');
  }

  let answer;
  try {
    answer = await getAIProvider().generate('doubt-assistant', {
      question,
      depth,
      conversationContext,
      answerRequirements
    });
  } catch (error) {
    if (isProduction()) throw error;
    if (error && (error.status === 429 || error.status === 503 || !error.status)) {
      logger.warn({ err: error.message }, '[AI Doubt] External LLM temporarily unavailable, using curriculum engine fallback:');
      answer = await fallbackProvider.generate('doubt-assistant', { question, depth, conversationContext });
    } else {
      throw error;
    }
  }

  if (!isValidDoubtAnswer(answer)) {
    if (isProduction()) throw invalidAIResponseError();
    answer = await fallbackProvider.generate('doubt-assistant', { question, depth, conversationContext });
  }

  // 4. Output Guardrail & Persistence
  answer = aiGuardrailService.evaluateOutput(answer);
  await aiCache.set(question, answer, depth);
  await AIChatHistory.create({ userId, conversationId, question, answer: JSON.stringify(answer) });

  const responseData = { ...answer };
  if (includeMetadata) {
    responseData.conversationId = conversationId;
    responseData.depth = depth;
  }
  return { message: 'AI answer generated', data: responseData };
};

module.exports = {
  isProduction,
  invalidAIResponseError,
  executeAITask,
  extractList,
  classifyAIError,
  resolveStudentDoubt,
  fallbackProvider: defaultFallbackProvider
};
