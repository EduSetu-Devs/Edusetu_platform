const { Op } = require('sequelize');
const {
  StudentProfile,
  TeacherProfile,
  ParentProfile,
  ParentStudent,
  TeachingSession,
  Homework,
  HomeworkSubmission,
  AIChatHistory,
  ClassFeedback,
  TeachingSessionParticipant
} = require('../models');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const { getAcademicProfile, teacherCanAccessStudent } = require('../services/studentAcademicProfileService');
const aiGuardrailService = require('../services/aiGuardrailService');
const {
  isProduction,
  invalidAIResponseError,
  executeAITask,
  extractList,
  classifyAIError,
  resolveStudentDoubt,
  fallbackProvider
} = require('../services/aiOrchestratorService');

const findStudent = (identifier) => StudentProfile.findOne({
  where: !isNaN(Number(identifier))
    ? { [Op.or]: [{ id: Number(identifier) }, { studentId: String(identifier) }] }
    : { studentId: String(identifier) }
});

const getOwnStudent = (userId) => StudentProfile.findOne({ where: { userId } });
const getOwnTeacher = (userId) => TeacherProfile.findOne({ where: { userId } });

const handleAIError = (res, error) => {
  const { statusCode, message } = classifyAIError(error);
  return errorResponse(res, statusCode, message);
};

const academicSummary = (profile) => ({
  subjects: profile.subjects,
  attendance: profile.attendance,
  assignments: profile.assignments,
  teacherFeedback: profile.feedback.map(({ understandingLevel, feedback, improvementTopics }) => ({
    understandingLevel,
    feedback,
    improvementTopics
  }))
});

const studentPerformance = async (req, res) => {
  try {
    const student = await getOwnStudent(req.user.id);
    const profile = student && await getAcademicProfile(student.id);
    if (!profile) return errorResponse(res, 404, 'Student profile not found');

    const query = { subject: req.query?.subject, topic: req.query?.topic };
    const rawPerformance = await executeAITask('performance-analysis', { ...profile, query });
    const hasValidPerformance = rawPerformance && typeof rawPerformance === 'object' && Array.isArray(rawPerformance.strongSubjects);
    if (!hasValidPerformance && isProduction()) throw invalidAIResponseError();

    const performanceResult = hasValidPerformance
      ? rawPerformance
      : await fallbackProvider.generate('performance-analysis', { ...profile, query });
    return successResponse(res, 200, 'Performance analysis generated', performanceResult);
  } catch (error) {
    return handleAIError(res, error);
  }
};

const studentRecommendations = async (req, res) => {
  try {
    const student = await getOwnStudent(req.user.id);
    const profile = student && await getAcademicProfile(student.id);
    if (!profile) return errorResponse(res, 404, 'Student profile not found');

    const query = { subject: req.query?.subject, topic: req.query?.topic };
    const rawRecommendations = await executeAITask('study-recommendations', { ...profile, query });
    const requestedRecommendations = Array.isArray(rawRecommendations)
      ? rawRecommendations
      : (Array.isArray(rawRecommendations?.recommendations) ? rawRecommendations.recommendations : null);
    if (!requestedRecommendations && isProduction()) throw invalidAIResponseError();

    const recommendations = requestedRecommendations
      || await fallbackProvider.generate('study-recommendations', { ...profile, query });
    return successResponse(res, 200, 'Study recommendations generated', { recommendations });
  } catch (error) {
    return handleAIError(res, error);
  }
};

const studyPlan = async (req, res) => {
  try {
    const { subject, topic, availableDays, targetDate, understandingLevel } = req.body || {};
    const safeSubject = String(subject || 'Mathematics').trim() || 'Mathematics';
    const safeTopic = String(topic || 'Core Curriculum').trim() || 'Core Curriculum';
    const days = Math.max(1, Math.min(14, Number(availableDays) || 5));

    const subjectGuard = aiGuardrailService.evaluateInput(safeSubject);
    const topicGuard = aiGuardrailService.evaluateInput(safeTopic);
    if (!subjectGuard.safe || !topicGuard.safe) {
      return errorResponse(res, 400, 'Subject or topic contains prohibited or unsafe content');
    }

    const raw = await executeAITask('study-plan', {
      subject: safeSubject,
      topic: safeTopic,
      availableDays: days,
      targetDate,
      understandingLevel
    });
    const rawPlan = extractList(raw, ['plan', 'tasks']);

    const plan = rawPlan.map((task, index) => {
      const taskList = Array.isArray(task?.tasks) ? task.tasks.map((item) => String(item).trim()).filter(Boolean) : [];
      const activityValue = typeof task?.activity === 'string' ? task.activity.trim()
        : (typeof task?.focus === 'string' ? task.focus.trim()
        : (typeof task?.title === 'string' ? task.title.trim()
        : (typeof task?.task === 'string' ? task.task.trim()
        : (typeof task?.name === 'string' ? task.name.trim()
         : (taskList.length ? taskList[0] : `Study task ${index + 1}`)))));
      const descriptionValue = typeof task?.description === 'string' ? task.description
        : (typeof task?.details === 'string' ? task.details
        : (taskList.length > 1 ? taskList.slice(1).join('; ') : ''));
      return {
        day: Number(task?.day) || index + 1,
        activity: activityValue,
        description: descriptionValue,
        completed: Boolean(task?.completed)
      };
    });

    if (!plan.length || plan.some((task) => !task.activity)) {
      return errorResponse(res, 502, 'AI returned an invalid study plan. Please try again.');
    }
    return successResponse(res, 200, 'Study plan generated', { plan });
  } catch (error) {
    return handleAIError(res, error);
  }
};

const askDoubt = async (req, res) => {
  try {
    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (!rawQuestion || rawQuestion.length > 2000) {
      return errorResponse(res, 400, 'A question up to 2000 characters is required');
    }

    const conversationId = typeof req.body?.conversationId === 'string' && req.body.conversationId.trim()
      ? req.body.conversationId.trim()
      : `conv_${req.user?.id || 'anon'}_${Date.now()}`;
    const depth = req.body?.depth === 'deep' ? 'deep' : 'quick';

    const result = await resolveStudentDoubt({
      userId: req.user.id,
      rawQuestion,
      conversationId,
      depth,
      hasConversationId: Boolean(req.body?.conversationId),
      includeMetadata: Boolean(req.body?.conversationId || req.body?.depth)
    });

    return successResponse(res, 200, result.message, result.data);
  } catch (error) {
    return handleAIError(res, error);
  }
};

const chatHistory = async (req, res) => {
  try {
    const where = { userId: req.user.id };
    if (req.query?.conversationId) {
      where.conversationId = String(req.query.conversationId).trim();
    }
    const rows = await AIChatHistory.findAll({
      where,
      attributes: ['id', 'conversationId', 'question', 'answer', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: 50
    });
    return successResponse(res, 200, 'AI chat history retrieved', {
      history: rows.map((row) => ({
        ...row.toJSON(),
        answer: (() => { try { return JSON.parse(row.answer); } catch { return { summary: row.answer }; } })()
      }))
    });
  } catch (error) {
    return handleAIError(res, error);
  }
};

const studentPractice = async (req, res) => {
  try {
    const { subject, topic, difficulty = 'Easy', count = 5 } = req.body || {};
    if (!subject || !topic) return errorResponse(res, 400, 'Subject and topic are required');

    const subjectGuard = aiGuardrailService.evaluateInput(subject);
    const topicGuard = aiGuardrailService.evaluateInput(topic);
    if (!subjectGuard.safe || !topicGuard.safe) {
      return errorResponse(res, 400, 'Subject or topic contains prohibited or unsafe content');
    }

    const raw = await executeAITask('practice-questions', { subject, topic, difficulty, count });
    const rawQuestions = extractList(raw, ['questions', 'tasks', 'items']);

    const questions = rawQuestions.map((item, index) => ({
      id: item?.id ?? index + 1,
      question: String(item?.question || item?.prompt || `Practice question ${index + 1}`).trim(),
      difficulty: item?.difficulty || difficulty,
      hint: typeof item?.hint === 'string' ? item.hint : 'Start with the definition and show each step.',
      answer: String(item?.answer || item?.solution || 'Check your working.').trim(),
      explanation: typeof item?.explanation === 'string' ? item.explanation : ''
    }));
    if (!questions.length || questions.some((item) => !item.question || !item.answer)) {
      return errorResponse(res, 502, 'AI returned invalid practice questions. Please try again.');
    }
    return successResponse(res, 200, 'Practice questions generated', { mode: 'practice', subject, topic, questions });
  } catch (error) {
    return handleAIError(res, error);
  }
};

const studentQuiz = async (req, res) => {
  try {
    const { subject, topic, difficulty = 'Easy' } = req.body || {};
    if (!subject || !topic) return errorResponse(res, 400, 'Subject and topic are required');

    const subjectGuard = aiGuardrailService.evaluateInput(subject);
    const topicGuard = aiGuardrailService.evaluateInput(topic);
    if (!subjectGuard.safe || !topicGuard.safe) {
      return errorResponse(res, 400, 'Subject or topic contains prohibited or unsafe content');
    }

    const raw = await executeAITask('quiz', { subject, topic, difficulty });
    const rawQuestions = extractList(raw, ['questions', 'tasks', 'items']);

    const questions = rawQuestions.map((item, index) => ({
      id: item?.id ?? index + 1,
      question: String(item?.question || item?.prompt || `Question ${index + 1}`).trim(),
      answer: String(item?.answer || item?.solution || '').trim(),
      explanation: typeof item?.explanation === 'string' ? item.explanation : ''
    }));
    if (!questions.length || questions.some((item) => !item.question || !item.answer)) {
      return errorResponse(res, 502, 'AI returned an invalid quiz. Please try again.');
    }
    return successResponse(res, 200, 'Quiz generated', { mode: 'quiz', subject, topic, questions });
  } catch (error) {
    return handleAIError(res, error);
  }
};

const teacherStudentInsights = async (req, res) => {
  try {
    const teacher = await getOwnTeacher(req.user.id);
    const student = await findStudent(req.params.studentId);
    if (!student || !await teacherCanAccessStudent(teacher, student.id)) {
      return errorResponse(res, 404, 'Student is outside your authorized teaching scope');
    }
    const profile = await getAcademicProfile(student.id);
    const insights = await executeAITask('teacher-student-insights', profile);
    return successResponse(res, 200, 'Student insights generated', {
      ...insights,
      academicSummary: academicSummary(profile),
      advisoryOnly: true
    });
  } catch (error) {
    return handleAIError(res, error);
  }
};

const teacherClassInsights = async (req, res) => {
  try {
    const teacher = await getOwnTeacher(req.user.id);
    const session = await TeachingSession.findOne({
      where: { id: req.params.sessionId, teacherProfileId: teacher?.id },
      include: [
        { model: ClassFeedback, as: 'feedback' },
        { model: TeachingSessionParticipant, as: 'participants' }
      ]
    });
    if (!session) return errorResponse(res, 404, 'Class is not owned by this teacher');

    const payload = {
      topic: session.title,
      subject: session.subjectName,
      status: session.status,
      participants: (session.participants || []).map((item) => ({
        role: item.role,
        joined: Boolean(item.joinedAt),
        left: Boolean(item.leftAt)
      })),
      feedback: session.feedback || null
    };
    return successResponse(res, 200, 'Class insights generated', {
      summary: `Recorded class topic: ${payload.topic}.`,
      attendance: payload.participants,
      topicsCovered: [payload.topic],
      participation: payload.participants.length ? payload.participants : [],
      followUp: payload.feedback?.improvementTopics || 'Review the stored class notes and teacher feedback.'
    });
  } catch (error) {
    return handleAIError(res, error);
  }
};

const teacherAssignmentAnalysis = async (req, res) => {
  try {
    const teacher = await getOwnTeacher(req.user.id);
    const submission = await HomeworkSubmission.findByPk(req.params.submissionId, {
      include: [
        { model: Homework, as: 'homework' },
        { model: StudentProfile, as: 'studentProfile' }
      ]
    });
    if (!submission || submission.homework?.assignedBy !== teacher?.userId) {
      return errorResponse(res, 404, 'Submission is not owned by this teacher');
    }
    if (!submission.submissionText?.trim()) {
      return errorResponse(res, 400, 'Only text submissions can be analyzed');
    }
    return successResponse(res, 200, 'Assignment analysis generated', {
      analysis: {
        conceptUnderstanding: 'Review the submitted text alongside the official rubric.',
        mistakeCategories: [],
        improvementAreas: ['Compare the response with class notes and teacher feedback.'],
        suggestedTopics: [submission.homework.subject],
        advisoryOnly: true
      }
    });
  } catch (error) {
    return handleAIError(res, error);
  }
};

const parentInsights = async (req, res) => {
  try {
    const parent = await ParentProfile.findOne({ where: { userId: req.user.id } });
    const student = await findStudent(req.params.studentId);
    if (!parent || !student || !await ParentStudent.findOne({ where: { parentProfileId: parent.id, studentProfileId: student.id } })) {
      return errorResponse(res, 403, 'Access denied for this child');
    }
    const profile = await getAcademicProfile(student.id);
    const insights = await executeAITask('parent-child-insights', profile);
    return successResponse(res, 200, 'Child insights generated', {
      insights,
      academicSummary: academicSummary(profile)
    });
  } catch (error) {
    return handleAIError(res, error);
  }
};

module.exports = {
  studentPerformance,
  studentRecommendations,
  studyPlan,
  askDoubt,
  chatHistory,
  studentPractice,
  studentQuiz,
  teacherStudentInsights,
  teacherClassInsights,
  teacherAssignmentAnalysis,
  parentInsights
};
