const BaseAIProvider = require('./BaseAIProvider');
const logger = require('../../utils/logger');

class OpenAIProvider extends BaseAIProvider {
  formatTaskPrompt(task, payload) {
    if (task === 'quiz') {
      return `Generate a 5-question interactive educational quiz testing student mastery of "${payload.topic}" in "${payload.subject}" at ${payload.difficulty || 'Medium'} difficulty.
Questions must be real, concrete, solvable problems (e.g. solve for x, calculate a value, state a definition).
Every question must have:
- id: integer
- question: concrete question string
- answer: concise, direct answer string (e.g. "5", "12", "Newton", "Mitochondria") that a student can easily type into an input box
- explanation: clear step-by-step explanation showing why that answer is correct
- hint: a helpful clue guiding the student without giving away the answer
Return strictly valid JSON in this exact structure:
{
  "mode": "quiz",
  "subject": "${payload.subject}",
  "topic": "${payload.topic}",
  "questions": [
    { "id": 1, "question": "...", "answer": "...", "explanation": "...", "hint": "..." }
  ]
}`;
    }

    if (task === 'study-plan') {
      return `Create a structured ${payload.availableDays || 5}-day study plan for mastering "${payload.topic}" in "${payload.subject}".
For each day, provide:
- day: integer (1 to ${payload.availableDays || 5})
- activity: concise title of the specific subtopic or concept for that day
- description: detailed, educational guidance on what formulas, theory, exercises, and revision to perform on that day
- completed: false
Return strictly valid JSON in this exact structure:
{
  "plan": [
    { "day": 1, "activity": "...", "description": "...", "completed": false }
  ]
}`;
    }

    if (task === 'doubt-assistant') {
      const historyContext = Array.isArray(payload.conversationContext) && payload.conversationContext.length
        ? `Prior Conversation Context:\n${payload.conversationContext.map((c) => `Student: ${c.question}\nAssistant: ${c.answer}`).join('\n\n')}\n\n`
        : '';
      const depthNotice = payload.depth === 'deep'
        ? `\n[DEPTH MODE: DEEP-DIVE PEDAGOGICAL MASTERCLASS]\nDeliver an exhaustive, conceptually rigorous breakdown including: 1) Intuition & Analogy, 2) Formal Mathematical/Scientific Derivation, 3) Solved Exemplar, 4) Common Traps/Misconceptions to avoid.\n`
        : '';
      return `${historyContext}Student Question: "${payload.question}"
${payload.answerRequirements || ''}${depthNotice}
Provide an accurate, educational answer. If the question is in Hindi, respond in clear Hindi; if in English, respond in English.
Return strictly valid JSON:
{
  "explanation": "...",
  "steps": ["Step 1...", "Step 2..."],
  "summary": "..."
}`;
    }

    if (task === 'practice-questions' || task === 'practice') {
      return `Generate ${payload.count || 5} practice questions for "${payload.topic}" in "${payload.subject}" at ${payload.difficulty || 'Medium'} difficulty.
Return strictly valid JSON:
{
  "questions": [
    { "id": 1, "question": "...", "difficulty": "${payload.difficulty || 'Medium'}", "hint": "...", "answer": "...", "explanation": "..." }
  ]
}`;
    }

    return JSON.stringify({ task, payload });
  }

  async generate(task, payload) {
    if (!process.env.AI_API_KEY) throw new Error('AI provider is not configured');

    const configuredTimeout = parseInt(process.env.AI_TIMEOUT_MS, 10);
    const timeoutMs = Number.isFinite(configuredTimeout)
      ? Math.min(60000, Math.max(2000, configuredTimeout))
      : 15000;
    const configuredMaxTokens = parseInt(process.env.AI_MAX_TOKENS, 10);
    const maxTokens = Number.isFinite(configuredMaxTokens)
      ? Math.min(4000, Math.max(100, configuredMaxTokens))
      : 1500;

    const promptContent = this.formatTaskPrompt(task, payload);
    const candidateModels = [
      process.env.AI_MODEL,
      'openrouter/free',
      'nvidia/nemotron-3.5-lightning:free',
      'dots-studio/dots-3-note-preview:free',
      'cohere/north-mini-code:free',
      'liquid/lfm-2.5-2.6b:free'
    ].filter(Boolean);

    // Ensure unique models preserving cascade priority order
    const uniqueModels = [...new Set(candidateModels)];

    let lastError = null;

    for (const modelName of uniqueModels.slice(0, 3)) {
      try {
        const response = await fetch(process.env.AI_API_URL || 'https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(timeoutMs),
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.AI_API_KEY}`,
            'HTTP-Referer': process.env.CLIENT_URL || 'https://edusetu-platform.onrender.com',
            'X-Title': 'EduSetu'
          },
          body: JSON.stringify({
            model: modelName,
            temperature: 0.3,
            max_tokens: maxTokens,
            messages: [
              {
                role: 'system',
                content: 'You are an expert school tutor and curriculum specialist. You generate high-quality educational study plans, quizzes, and problem explanations. Return strictly valid JSON without any markdown formatting.'
              },
              { role: 'user', content: promptContent }
            ]
          })
        });

        if (!response.ok) {
          let providerError = {};
          try {
            const parsed = await response.json();
            const errorBody = parsed && typeof parsed === 'object' ? parsed.error || parsed : {};
            providerError = {
              status: response.status,
              providerCode: typeof errorBody.code === 'string' ? errorBody.code : undefined,
              providerType: typeof errorBody.type === 'string' ? errorBody.type : undefined,
              message: typeof errorBody.message === 'string' ? errorBody.message : `AI provider request failed (HTTP ${response.status})`
            };
          } catch {
            providerError = {
              status: response.status,
              message: `AI provider request failed (HTTP ${response.status})`
            };
          }

          // If unauthorized (invalid API key), halt immediately so credentials can be corrected
          if (response.status === 401) {
            const err = new Error(providerError.message);
            err.status = 401;
            if (providerError.providerCode) err.providerCode = providerError.providerCode;
            if (providerError.providerType) err.providerType = providerError.providerType;
            throw err;
          }

          // For all other errors (429 rate-limit, 404 deprecated model, 500/502/503 upstream overload), fallback to next candidate
          logger.warn(`[AI Cascade] Model "${modelName}" returned HTTP ${response.status} (${providerError.message || 'error'}), cascading to next free model...`);
          lastError = new Error(providerError.message);
          lastError.status = response.status;
          continue;
        }

        const body = await response.json();
        const content = body.choices?.[0]?.message?.content || '{}';
        try {
          return JSON.parse(content);
        } catch (parseErr) {
          const match = content.match(/\{[\s\S]*\}/);
          if (match) {
            try { return JSON.parse(match[0]); } catch (inner) { /* fall through */ }
          }
          logger.warn(`[AI Cascade] Model "${modelName}" returned non-JSON content, cascading to next model...`);
          lastError = new Error('AI provider returned invalid JSON');
          continue;
        }
      } catch (err) {
        if (err.status === 401) throw err;
        lastError = err;
        logger.warn(`[AI Cascade] Exception calling model "${modelName}": ${err.message}, trying next fallback...`);
      }
    }

    throw lastError || new Error('All AI candidate models failed');
  }
}

module.exports = OpenAIProvider;
