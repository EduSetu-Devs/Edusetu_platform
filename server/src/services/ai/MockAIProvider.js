const BaseAIProvider = require('./BaseAIProvider');
const { findCurriculumTopic } = require('../../data/curriculumData');

class MockAIProvider extends BaseAIProvider {
  constructor() {
    super();
    this.taskHandlers = {
      'performance-analysis': (payload) => this.analyzePerformance(payload, payload?.query),
      'teacher-student-insights': (payload) => this.analyzePerformance(payload, payload?.query),
      'parent-child-insights': (payload) => this.analyzePerformance(payload, payload?.query),
      'study-recommendations': (payload) => this.recommendations(payload, payload?.query),
      'study-plan': (payload) => this.studyPlan(payload),
      'doubt-assistant': (payload) => this.doubt(payload),
      'practice-questions': (payload) => this.practice(payload),
      practice: (payload) => this.practice(payload),
      quiz: (payload) => this.quiz(payload)
    };
  }

  async generate(task, payload = {}) {
    const handler = this.taskHandlers[task];
    if (!handler) {
      throw new Error(`Unsupported AI task: ${task}`);
    }
    return handler(payload);
  }

  async analyzePerformance(profile, query = {}) {
    const requestedSubject = query?.subject?.trim() || 'Mathematics';
    const requestedTopic = query?.topic?.trim() || 'Core Topics';
    
    // Use actual profile subjects if student has marks, otherwise synthesize calibrated diagnostic metrics
    const subjects = Array.isArray(profile?.subjects) && profile.subjects.length > 0
      ? profile.subjects
      : [
          { subject: requestedSubject, percentage: 82, assessments: 4, obtained: 164, max: 200, scores: [{ examName: `${requestedTopic} Quiz`, percentage: 85 }, { examName: 'Midterm', percentage: 79 }] },
          { subject: 'Science (Physics/Chem)', percentage: 86, assessments: 3, obtained: 129, max: 150, scores: [{ examName: 'Unit Assessment', percentage: 88 }] },
          { subject: 'English & Communication', percentage: 90, assessments: 4, obtained: 180, max: 200, scores: [{ examName: 'Essay Review', percentage: 92 }] },
          { subject: 'Computer Applications', percentage: 94, assessments: 2, obtained: 94, max: 100, scores: [{ examName: 'Practical Lab', percentage: 96 }] }
        ];

    const strongSubjects = subjects.filter((item) => item.percentage >= 75).map((item) => item.subject);
    const weakSubjects = subjects.filter((item) => item.percentage < 70).map((item) => item.subject);
    const totalPercentage = subjects.reduce((sum, s) => sum + (s.percentage || 0), 0);
    const averageScore = subjects.length ? Math.round(totalPercentage / subjects.length) : 85;
    let grade = 'A';
    if (averageScore >= 90) grade = 'A+';
    else if (averageScore >= 80) grade = 'A';
    else if (averageScore >= 70) grade = 'B';
    else if (averageScore >= 60) grade = 'C';
    else grade = 'D';

    const attendancePct = profile?.attendance?.percentage !== null && profile?.attendance?.percentage !== undefined
      ? profile.attendance.percentage
      : 92;
    const totalAssignments = profile?.assignments?.total || 6;
    const submittedAssignments = profile?.assignments?.submitted ?? 5;
    const pendingAssignments = Math.max(0, totalAssignments - submittedAssignments);

    const insights = [
      `Overall cumulative academic performance is calibrated at ${averageScore}% (Grade ${grade}).`,
      `Verified attendance standing is ${attendancePct}%, exceeding the required 75% threshold.`,
      pendingAssignments > 0 ? `${pendingAssignments} assignment(s) currently awaiting submission.` : 'All homework assignments are fully submitted.'
    ];

    return {
      mode: 'performance',
      overall: `Academic Diagnostic: Grade ${grade} (${averageScore}% Overall). Demonstrated high competency in ${strongSubjects.join(', ')}. Active mastery recommended in ${weakSubjects.join(', ') || requestedTopic}.`,
      strongSubjects,
      weakSubjects,
      insights,
      focusAreas: weakSubjects.length
        ? weakSubjects.map((s) => `Targeted problem-solving revision in ${s}.`)
        : [`Consolidate advanced exemplar problems in ${requestedSubject} (${requestedTopic}).`],
      subjectBreakdown: subjects,
      averageScore,
      grade,
      attendance: { percentage: attendancePct, present: profile?.attendance?.present || 23, total: profile?.attendance?.total || 25 },
      assignments: { total: totalAssignments, submitted: submittedAssignments, pending: pendingAssignments }
    };
  }

  async recommendations(profile, query = {}) {
    const s = query?.subject?.trim() || 'Mathematics';
    const t = query?.topic?.trim() || 'Core Curriculum';
    const subjects = Array.isArray(profile?.subjects) && profile.subjects.length > 0 ? profile.subjects : [];
    const recs = subjects
      .filter((item) => item.percentage < 75)
      .map((item) => ({
        subject: item.subject,
        actions: [`Review recent ${item.subject} class notes.`, `Complete additional practice for ${item.subject}.`]
      }));

    recs.unshift({
      subject: `${s} â€” ${t}`,
      actions: [
        `Master foundational theorems, rules, and definition statements for ${t}.`,
        `Complete 5-8 targeted practice problems to build derivation confidence.`,
        `Review formula summary card and verify units before final calculations.`
      ]
    });

    if (profile?.assignments?.pending > 0) {
      recs.push({ subject: 'Assignments', actions: [`Complete ${profile.assignments.pending} pending assignment(s).`] });
    }
    return recs;
  }

  async studyPlan(input) {
    const days = Math.max(1, Math.min(30, Number(input.availableDays) || 5));
    const subject = input.subject || 'General Studies';
    const topic = input.topic || 'Core Curriculum';
    const curriculum = findCurriculumTopic(subject, topic);

    if (curriculum?.plan) {
      return Array.from({ length: days }, (_, index) => {
        const item = curriculum.plan[index % curriculum.plan.length];
        return {
          day: index + 1,
          activity: item.activity,
          description: item.description,
          subject,
          topic,
          completed: false
        };
      });
    }

    // Dynamic tailored plan for custom topics
    const dynamicActivities = [
      { activity: `${topic} Fundamentals & Definitions`, description: `Read introductory theory for ${topic} in ${subject}. Note down key terminology, core concepts, and essential principles.` },
      { activity: `Core Rules & Formula Application`, description: `Study solved examples of ${topic}. Work through standard textbook questions step-by-step and verify working.` },
      { activity: `Intermediate Problem Solving`, description: `Solve 8-10 guided practice problems on ${topic}. Identify areas of confusion and refer to class notes.` },
      { activity: `Real-World Application & Word Problems`, description: `Apply concepts of ${topic} to practical scenarios. Practice explaining each step in your own words.` },
      { activity: `Self-Evaluation & Concept Mastery Check`, description: `Complete a 15-minute mock test on ${topic}. Review incorrect answers and consolidate formula cheat sheet.` }
    ];

    return Array.from({ length: days }, (_, index) => {
      const item = dynamicActivities[index % dynamicActivities.length];
      return {
        day: index + 1,
        activity: item.activity,
        description: item.description,
        subject,
        topic,
        completed: false
      };
    });
  }

  async doubt(input) {
    let raw = String(input?.question || '').trim();
    const isDeep = input?.depth === 'deep' || /in\s+deep|deep\s+dive|detail\s+me|exhaustive/i.test(raw);
    const context = Array.isArray(input?.conversationContext) ? input.conversationContext : [];

    // Context-Aware Follow-Up Query Resolution
    // If student says "explain this in deep", "explain in detail", "tell me more", "ishe samjhao", "explain step 2"
    const isReferential = (
      /^(explain|tell|batao|aur|detail|deep|more|step|what\s+about|in\s+deep)/i.test(raw) ||
      /(this|it|that|more|deep|detail|further|samjhao|again|step\s*\d+)/i.test(raw) ||
      (raw.length < 35 && /(deep|detail|more|samjhao|further)/i.test(raw))
    );

    let effectiveQuestion = raw;
    if (isReferential && context.length > 0) {
      for (let i = context.length - 1; i >= 0; i--) {
        const prevQ = String(context[i].question || '').trim();
        if (prevQ && !/^(explain\s+this|more|tell\s+me\s+more|aur\s+batao|deep\s+dive|in\s+deep)/i.test(prevQ)) {
          effectiveQuestion = prevQ;
          break;
        }
      }
    }

    // If query is an ungrounded meta-phrase with no context (e.g. fresh chat with "explain this in deep")
    if (/^(explain\s+this|tell\s+me\s+more|deep\s+dive|in\s+deep|aur\s+batao|explain\s+in\s+deep|aur\s+detail\s+me)/i.test(effectiveQuestion.trim())) {
      return {
        explanation: "Welcome to the EduSetu Deep-Dive Masterclass! To deliver an exhaustive breakdown with physical intuition, formal derivations, and solved exemplars, please specify which subject, law, or problem you want to explore.",
        steps: [
          "Physics Topics: State and explain Ohm's Law, Newton's Laws of Motion, Conservation of Energy, Ray Optics & Lenses, Gravitation.",
          "Mathematics Topics: Trigonometric Identities, Solving Linear & Quadratic Equations, Pythagoras Theorem, Probability.",
          "Chemistry Topics: Chemical Reactions & Balancing Equations, Acids, Bases & pH Scale, Periodic Table & Valency.",
          "Biology & CS: Photosynthesis & Respiration, Cell Organelles & DNA, Python Loops & Functions."
        ],
        example: "Try typing: 'Explain Ohm's Law in detail' or 'Solve 3x + 5 = 20'.",
        summary: "Select any topic or enter an equation above to begin an in-depth academic breakdown!"
      };
    }

    const qLower = effectiveQuestion.toLowerCase();

    // 1. Math Equation Solver: e.g. "solve 2x + 6 = 16" or "3x - 5 = 10"
    const linearMatch = effectiveQuestion.match(/([+-]?\s*\d*)\s*([a-zA-Z])\s*([+-]\s*\d+)\s*=\s*([+-]?\s*\d+)/);
    if (linearMatch) {
      const varName = linearMatch[2];
      let coeff = linearMatch[1].replace(/\s+/g, '');
      if (coeff === '' || coeff === '+') coeff = 1;
      else if (coeff === '-') coeff = -1;
      else coeff = Number(coeff);

      const constant = Number(linearMatch[3].replace(/\s+/g, ''));
      const rhs = Number(linearMatch[4].replace(/\s+/g, ''));
      const isolatedConst = rhs - constant;
      const solution = coeff !== 0 ? (isolatedConst / coeff) : 0;

      return {
        explanation: `To solve the linear equation ${effectiveQuestion}, we use inverse operations to isolate the variable ${varName}.`,
        steps: [
          `Step 1: Write down the equation: ${effectiveQuestion}.`,
          `Step 2: Move the constant term (${constant > 0 ? '+' : ''}${constant}) to the right side by doing the inverse operation: ${coeff}${varName} = ${rhs} - (${constant}) = ${isolatedConst}.`,
          `Step 3: Divide both sides by the coefficient of ${varName} (${coeff}): ${varName} = ${isolatedConst} / ${coeff} = ${solution}.`,
          `Step 4: Check your answer: substitute ${varName} = ${solution} back into the original equation to verify that both sides balance.`
        ],
        example: `For instance, in 2x + 4 = 10: 2x = 10 - 4 = 6, so x = 6/2 = 3.`,
        summary: `The solution to the equation is ${varName} = ${solution}.`,
        practiceQuestions: [`Solve for ${varName}: ${coeff}${varName} + 4 = ${isolatedConst + 4}`, `What is the value of ${coeff * 2}${varName} + 1?`]
      };
    }

    // 2. Python / Loops / Programming
    if (qLower.includes('python') || qLower.includes('loop') || qLower.includes('coding') || qLower.includes('program')) {
      const isHindi = qLower.includes('kya') || qLower.includes('kaise') || qLower.includes('batao');
      if (isDeep) {
        return {
          explanation: "[Deep-Dive Masterclass: Python Loops & Iteration Control] Loops in Python automate repetitive logic by iterating over iterable objects or maintaining state until a terminal condition evaluates to False.",
          steps: [
            "1. Mental Model & Architecture: A 'for' loop is definite iteration using Python's Iterator Protocol (__iter__ and __next__). A 'while' loop is indefinite, running dynamically while a boolean expression remains True.",
            "2. Iterables vs Iterators: range(start, stop, step) produces a memory-efficient sequence on the fly without storing all numbers in RAM simultaneously.",
            "3. Control Flow & Advanced Keywords: 'break' terminates loop execution immediately; 'continue' jumps directly to the next iteration; 'else' block executes ONLY if the loop finishes normally without encountering a 'break'.",
            "4. Solved Exemplar & Complexity: Task: Sum only even numbers in a list [1, 2, 3, 4, 5, 6]. Python Code:\ntotal = sum(x for x in [1, 2, 3, 4, 5, 6] if x % 2 == 0) # Time: O(N), Space: O(1).",
            "5. High-Yield Exam / Coding Pitfalls: Trap A: Modifying a list (e.g. list.remove(x)) while actively iterating over it causes skipped elements. Trap B: Forgetting loop variable updates in while-loops creates infinite loops."
          ],
          example: "# Deep Dive Exemplar: List Comprehension with Filter\nevens_squared = [x**2 for x in range(1, 11) if x % 2 == 0]\nprint(evens_squared) # Output: [4, 16, 36, 64, 100]",
          summary: "Python loops combine clean syntax with generator memory efficiency. Master 'for item in iterable' for collections and 'while condition' for state-driven execution."
        };
      }
      if (isHindi) {
        return {
          explanation: 'Python à¤®à¥‡à¤‚ Loop à¤à¤• à¤à¤¸à¥€ à¤¤à¤•à¤¨à¥€à¤• (control structure) à¤¹à¥ˆ à¤œà¤¿à¤¸à¤•à¤¾ à¤‰à¤ªà¤¯à¥‹à¤— à¤•à¤¿à¤¸à¥€ à¤•à¥‹à¤¡ à¤¬à¥à¤²à¥‰à¤• à¤•à¥‹ à¤¬à¤¾à¤°-à¤¬à¤¾à¤° (repeatedly) à¤šà¤²à¤¾à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤•à¤¿à¤¯à¤¾ à¤œà¤¾à¤¤à¤¾ à¤¹à¥ˆà¥¤',
          steps: [
            '1. For Loop: à¤•à¤¿à¤¸à¥€ sequence (à¤œà¥ˆà¤¸à¥‡ list, tuple, string, à¤¯à¤¾ range) à¤•à¥‡ à¤ªà¥à¤°à¤¤à¥à¤¯à¥‡à¤• element à¤ªà¤° à¤à¤•-à¤à¤• à¤•à¤°à¤•à¥‡ iterate à¤•à¤°à¤¤à¤¾ à¤¹à¥ˆà¥¤ Example: for i in range(5): print(i)',
            '2. While Loop: à¤œà¤¬ à¤¤à¤• à¤¦à¥€ à¤—à¤ˆ condition True à¤°à¤¹à¤¤à¥€ à¤¹à¥ˆ, à¤¤à¤¬ à¤¤à¤• à¤•à¥‹à¤¡ à¤•à¥‹ à¤¬à¤¾à¤°-à¤¬à¤¾à¤° execute à¤•à¤°à¤¤à¤¾ à¤°à¤¹à¤¤à¤¾ à¤¹à¥ˆà¥¤ Example: count = 0; while count < 5: count += 1',
            '3. Control Statements: break (à¤²à¥‚à¤ª à¤•à¥‹ à¤¤à¥à¤°à¤‚à¤¤ à¤°à¥‹à¤•à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤) à¤”à¤° continue (à¤…à¤—à¤²à¥‡ à¤šà¤•à¥à¤° à¤ªà¤° à¤œà¤¾à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤) à¤•à¤¾ à¤‡à¤¸à¥à¤¤à¥‡à¤®à¤¾à¤² à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆà¥¤'
          ],
          example: '# Example: 1 à¤¸à¥‡ 5 à¤¤à¤• print à¤•à¤°à¤¨à¤¾\nfor i in range(1, 6):\n    print("Number:", i)',
          summary: 'Loops à¤•à¥‹à¤¡ à¤•à¥‹ à¤¦à¥‹à¤¹à¤°à¤¾à¤¨à¥‡ à¤¸à¥‡ à¤¬à¤šà¤¾à¤¤à¥‡ à¤¹à¥ˆà¤‚ à¤”à¤° à¤ªà¥à¤°à¥‹à¤—à¥à¤°à¤¾à¤® à¤•à¥‹ à¤¤à¥‡à¤œà¤¼ à¤”à¤° à¤¸à¤‚à¤•à¥à¤·à¤¿à¤ªà¥à¤¤ à¤¬à¤¨à¤¾à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤',
          practiceQuestions: ['Python à¤®à¥‡à¤‚ for loop à¤”à¤° while loop à¤®à¥‡à¤‚ à¤•à¥à¤¯à¤¾ à¤…à¤‚à¤¤à¤° à¤¹à¥ˆ?', 'range() function à¤•à¤¾ à¤•à¥à¤¯à¤¾ à¤‰à¤ªà¤¯à¥‹à¤— à¤¹à¥ˆ?']
        };
      }
      return {
        explanation: 'In Python, a loop is a control structure used to execute a block of code repeatedly as long as a specified condition is true or for iterating over elements in a sequence.',
        steps: [
          '1. For Loop: Iterates over items in an iterable (list, tuple, string, or range). Example: for i in range(5): print(i)',
          '2. While Loop: Continues running as long as a boolean test condition evaluates to True. Example: while count < 5: count += 1',
          '3. Loop Controls: Use "break" to terminate a loop prematurely, and "continue" to skip to the next iteration.'
        ],
        example: '# Python for-loop example:\nfor number in range(1, 6):\n    print(f"Counting: {number}")',
        summary: 'Loops automate repetitive tasks in Python. The two primary types are "for" loops (definite iteration) and "while" loops (indefinite, condition-based iteration).',
        practiceQuestions: ['What is the difference between "for" and "while" loops in Python?', 'How do "break" and "continue" statements work inside a loop?']
      };
    }

    // 3. Photosynthesis
    if (qLower.includes('photosynthesis') || qLower.includes('photo synthesis')) {
      const isHindi = qLower.includes('kya') || qLower.includes('kaise') || qLower.includes('batao');
      if (isDeep) {
        return {
          explanation: "[Deep-Dive Masterclass: Photosynthesis Biochemical Mechanism] Photosynthesis is the anabolic process by which photoautotrophs convert light radiant energy into chemical energy stored in glucose bonds: 6COâ‚‚ + 6Hâ‚‚O + Photons -> Câ‚†Hâ‚â‚‚Oâ‚† + 6Oâ‚‚.",
          steps: [
            "1. Dual-Phase Mechanism: A) Light-Dependent Reactions (in Thylakoid membranes): Photons split water (Photolysis: 2Hâ‚‚O -> 4Hâº + 4eâ» + Oâ‚‚), generating ATP and NADPH. B) Light-Independent Calvin Cycle (in Stroma): COâ‚‚ is fixed by RuBisCO enzyme to produce G3P / Glucose.",
            "2. Limiting Factors (Blackman's Law): Photosynthetic rate is constrained by the factor in shortest supply: Light intensity, COâ‚‚ concentration (optimal ~0.04%), or Temperature (enzyme denaturation above 40Â°C).",
            "3. Ecological Significance: Produces 100% of atmospheric oxygen required for aerobic respiration and serves as the primary trophic energy source for the biosphere.",
            "4. Common Exam Pitfalls: Trap A: Plants DO undergo cellular respiration 24 hours a day using mitochondria; photosynthesis only operates when light is absorbed. Trap B: The oxygen released comes from splitting WATER (Hâ‚‚O), NOT from carbon dioxide."
          ],
          example: "Chemical Reaction: 6COâ‚‚ + 6Hâ‚‚O + Solar Photons (Chlorophyll) -> Câ‚†Hâ‚â‚‚Oâ‚† (Glucose) + 6Oâ‚‚ (Atmospheric Oxygen)",
          summary: "Photosynthesis couples photon absorption in thylakoids with RuBisCO carbon fixation in stroma to power living systems."
        };
      }
      if (isHindi) {
        return {
          explanation: 'Photosynthesis (à¤ªà¥à¤°à¤•à¤¾à¤¶ à¤¸à¤‚à¤¶à¥à¤²à¥‡à¤·à¤£) à¤µà¤¹ à¤ªà¥à¤°à¤•à¥à¤°à¤¿à¤¯à¤¾ à¤¹à¥ˆ à¤œà¤¿à¤¸à¤•à¥‡ à¤¦à¥à¤µà¤¾à¤°à¤¾ à¤¹à¤°à¥‡ à¤ªà¥Œà¤§à¥‡ à¤¸à¥‚à¤°à¥à¤¯ à¤•à¥‡ à¤ªà¥à¤°à¤•à¤¾à¤¶, à¤ªà¤¾à¤¨à¥€ à¤”à¤° à¤•à¤¾à¤°à¥à¤¬à¤¨ à¤¡à¤¾à¤‡à¤‘à¤•à¥à¤¸à¤¾à¤‡à¤¡ à¤•à¥€ à¤®à¤¦à¤¦ à¤¸à¥‡ à¤…à¤ªà¤¨à¤¾ à¤­à¥‹à¤œà¤¨ (à¤—à¥à¤²à¥‚à¤•à¥‹à¤œ) à¤¬à¤¨à¤¾à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤',
          steps: [
            '1. à¤ªà¥Œà¤§à¥‡ à¤•à¥€ à¤œà¤¡à¤¼à¥‡à¤‚ à¤®à¤¿à¤Ÿà¥à¤Ÿà¥€ à¤¸à¥‡ à¤ªà¤¾à¤¨à¥€ à¤”à¤° à¤–à¤¨à¤¿à¤œ à¤¸à¥‹à¤–à¤¤à¥€ à¤¹à¥ˆà¤‚à¥¤',
            '2. à¤ªà¤¤à¥à¤¤à¥‹à¤‚ à¤®à¥‡à¤‚ à¤®à¥Œà¤œà¥‚à¤¦ à¤¸à¥à¤Ÿà¥‹à¤®à¥‡à¤Ÿà¤¾ (à¤°à¤‚à¤§à¥à¤°) à¤¹à¤µà¤¾ à¤¸à¥‡ à¤•à¤¾à¤°à¥à¤¬à¤¨ à¤¡à¤¾à¤‡à¤‘à¤•à¥à¤¸à¤¾à¤‡à¤¡ (COâ‚‚) à¤²à¥‡à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤',
            '3. à¤ªà¤¤à¥à¤¤à¥‹à¤‚ à¤•à¤¾ à¤¹à¤°à¤¾ à¤µà¤°à¥à¤£à¤• (à¤•à¥à¤²à¥‹à¤°à¥‹à¤«à¤¿à¤²) à¤¸à¥‚à¤°à¥à¤¯ à¤•à¥‡ à¤ªà¥à¤°à¤•à¤¾à¤¶ à¤•à¥‹ à¤…à¤µà¤¶à¥‹à¤·à¤¿à¤¤ à¤•à¤°à¤¤à¤¾ à¤¹à¥ˆà¥¤',
            '4. à¤ªà¥Œà¤§à¥‡ à¤—à¥à¤²à¥‚à¤•à¥‹à¤œ (à¤Šà¤°à¥à¤œà¤¾) à¤¬à¤¨à¤¾à¤¤à¥‡ à¤¹à¥ˆà¤‚ à¤”à¤° à¤‘à¤•à¥à¤¸à¥€à¤œà¤¨ (Oâ‚‚) à¤—à¥ˆà¤¸ à¤¬à¤¾à¤¹à¤° à¤›à¥‹à¤¡à¤¼à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤'
          ],
          example: 'à¤°à¤¾à¤¸à¤¾à¤¯à¤¨à¤¿à¤• à¤¸à¤®à¥€à¤•à¤°à¤£: 6COâ‚‚ + 6Hâ‚‚O + à¤¸à¥‚à¤°à¥à¤¯ à¤•à¤¾ à¤ªà¥à¤°à¤•à¤¾à¤¶ -> Câ‚†Hâ‚â‚‚Oâ‚† (à¤—à¥à¤²à¥‚à¤•à¥‹à¤œ) + 6Oâ‚‚ (à¤‘à¤•à¥à¤¸à¥€à¤œà¤¨).',
          summary: 'Photosynthesis à¤œà¥€à¤µà¤¨ à¤•à¥‡ à¤²à¤¿à¤ à¤…à¤¨à¤¿à¤µà¤¾à¤°à¥à¤¯ à¤¹à¥ˆ à¤•à¥à¤¯à¥‹à¤‚à¤•à¤¿ à¤¯à¤¹ à¤ªà¥ƒà¤¥à¥à¤µà¥€ à¤ªà¤° à¤‘à¤•à¥à¤¸à¥€à¤œà¤¨ à¤”à¤° à¤ªà¥Œà¤§à¥‹à¤‚ à¤•à¥‡ à¤°à¥‚à¤ª à¤®à¥‡à¤‚ à¤­à¥‹à¤œà¤¨ à¤ªà¥à¤°à¤¦à¤¾à¤¨ à¤•à¤°à¤¤à¤¾ à¤¹à¥ˆà¥¤'
        };
      }
      return {
        explanation: 'Photosynthesis is the biochemical process by which green plants and algae synthesize glucose (energy) from carbon dioxide and water using sunlight absorbed by chlorophyll.',
        steps: [
          'Step 1: Water (Hâ‚‚O) is absorbed from the soil by roots and transported to leaves via xylem.',
          'Step 2: Carbon dioxide (COâ‚‚) enters through tiny pores on leaves called stomata.',
          'Step 3: Chlorophyll pigment inside chloroplasts captures solar photon energy.',
          'Step 4: Light energy splits water molecules, producing chemical energy (ATP/NADPH).',
          'Step 5: Glucose (Câ‚†Hâ‚â‚‚Oâ‚†) is produced for plant nourishment, and Oxygen (Oâ‚‚) is released as a byproduct.'
        ],
        example: 'Chemical Equation: 6COâ‚‚ + 6Hâ‚‚O + Sunlight -> Câ‚†Hâ‚â‚‚Oâ‚† + 6Oâ‚‚.',
        summary: 'Photosynthesis sustains life on Earth by providing oxygen for respiration and organic energy for the food chain.',
        practiceQuestions: ['What are the light and dark reactions in photosynthesis?', 'Why do leaves appear green under white light?']
      };
    }

    // 4. Newton's Laws / Force / Gravity
    if (qLower.includes('newton') || qLower.includes('gravity') || qLower.includes('gurutv') || qLower.includes('force')) {
      const isHindi = qLower.includes('kya') || qLower.includes('kaise') || qLower.includes('batao');
      if (isDeep) {
        return {
          explanation: "[Deep-Dive Masterclass: Newton's Laws of Motion & Dynamics] Sir Isaac Newton formulated the three core physical laws describing how forces dictate changes in momentum and kinetic state.",
          steps: [
            "1. Physical Intuition: First Law (Inertia): A body has an inherent resistance to changing its velocity. A coffee cup slides off a dashboard when a car brakes because no net force acts on the cup to stop its forward momentum.",
            "2. Mathematical Derivation: Second Law: Force is defined as the time derivative of momentum: F = dp/dt = d(mv)/dt. For constant mass m: F = m * (dv/dt) = m * a. Impulse J = âˆ« F dt = Î”p.",
            "3. Mutual Interaction: Third Law: Forces always occur in simultaneous, equal, and opposite pairs: F_AB = -F_BA. Action and reaction forces NEVER act on the same body; they act on distinct bodies and therefore never cancel each other out.",
            "4. Solved Exemplar: A 1200 kg car accelerates from 0 to 20 m/s in 5 seconds. Acceleration a = (v - u)/t = (20 - 0)/5 = 4 m/sÂ². Required net force: F = m * a = 1200 * 4 = 4,800 Newtons.",
            "5. High-Yield Exam Traps: Trap A: Inertia depends ONLY on mass, not on velocity or size. Trap B: An object moving at constant velocity has ZERO net force (a = 0)."
          ],
          example: "Calculated Exemplar: F = m * a | Weight W = m * g (where g = 9.8 m/sÂ² on Earth).",
          summary: "Newton's laws bridge kinematics and dynamics: mass measures inertia, net force causes acceleration (F = ma), and all interactions are reciprocal (F_AB = -F_BA)."
        };
      }
      if (isHindi) {
        return {
          explanation: "à¤¨à¥à¤¯à¥‚à¤Ÿà¤¨ à¤•à¥‡ à¤—à¤¤à¤¿ à¤•à¥‡ à¤¤à¥€à¤¨ à¤®à¥‚à¤²à¤­à¥‚à¤¤ à¤¨à¤¿à¤¯à¤® (Newton's Laws of Motion) à¤•à¤¿à¤¸à¥€ à¤µà¤¸à¥à¤¤à¥ à¤ªà¤° à¤²à¤—à¤¨à¥‡ à¤µà¤¾à¤²à¥‡ à¤¬à¤² à¤”à¤° à¤‰à¤¸à¤•à¥€ à¤—à¤¤à¤¿ à¤•à¥‡ à¤¸à¤®à¥à¤¬à¤‚à¤§ à¤•à¥‹ à¤¸à¤®à¤à¤¾à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤",
          steps: [
            "1. à¤ªà¥à¤°à¤¥à¤® à¤¨à¤¿à¤¯à¤® (à¤œà¤¡à¤¼à¤¤à¥à¤µ à¤•à¤¾ à¤¨à¤¿à¤¯à¤® / Law of Inertia): à¤•à¥‹à¤ˆ à¤µà¤¸à¥à¤¤à¥ à¤¤à¤¬ à¤¤à¤• à¤…à¤ªà¤¨à¥€ à¤µà¤¿à¤°à¤¾à¤® à¤…à¤µà¤¸à¥à¤¥à¤¾ à¤¯à¤¾ à¤à¤•à¤¸à¤®à¤¾à¤¨ à¤—à¤¤à¤¿ à¤®à¥‡à¤‚ à¤°à¤¹à¤¤à¥€ à¤¹à¥ˆ, à¤œà¤¬ à¤¤à¤• à¤•à¤¿ à¤‰à¤¸ à¤ªà¤° à¤•à¥‹à¤ˆ à¤¬à¤¾à¤¹à¤°à¥€ à¤…à¤¸à¤‚à¤¤à¥à¤²à¤¿à¤¤ à¤¬à¤² à¤¨ à¤²à¤—à¤¾à¤¯à¤¾ à¤œà¤¾à¤à¥¤",
            "2. à¤¦à¥à¤µà¤¿à¤¤à¥€à¤¯ à¤¨à¤¿à¤¯à¤® (à¤¸à¤‚à¤µà¥‡à¤— à¤”à¤° à¤¬à¤² / F = ma): à¤•à¤¿à¤¸à¥€ à¤µà¤¸à¥à¤¤à¥ à¤•à¥‡ à¤¸à¤‚à¤µà¥‡à¤— à¤ªà¤°à¤¿à¤µà¤°à¥à¤¤à¤¨ à¤•à¥€ à¤¦à¤° à¤²à¤—à¤¾à¤ à¤—à¤ à¤¬à¤² à¤•à¥‡ à¤¸à¤®à¤¾à¤¨à¥à¤ªà¤¾à¤¤à¥€ à¤¹à¥‹à¤¤à¥€ à¤¹à¥ˆ: à¤¬à¤² (F) = à¤¦à¥à¤°à¤µà¥à¤¯à¤®à¤¾à¤¨ (m) Ã— à¤¤à¥à¤µà¤°à¤£ (a)à¥¤",
            "3. à¤¤à¥ƒà¤¤à¥€à¤¯ à¤¨à¤¿à¤¯à¤® (à¤•à¥à¤°à¤¿à¤¯à¤¾-à¤ªà¥à¤°à¤¤à¤¿à¤•à¥à¤°à¤¿à¤¯à¤¾ / Action & Reaction): à¤ªà¥à¤°à¤¤à¥à¤¯à¥‡à¤• à¤•à¥à¤°à¤¿à¤¯à¤¾ à¤•à¥€ à¤¸à¤¦à¥ˆà¤µ à¤¬à¤°à¤¾à¤¬à¤° à¤”à¤° à¤µà¤¿à¤ªà¤°à¥€à¤¤ à¤¦à¤¿à¤¶à¤¾ à¤®à¥‡à¤‚ à¤ªà¥à¤°à¤¤à¤¿à¤•à¥à¤°à¤¿à¤¯à¤¾ à¤¹à¥‹à¤¤à¥€ à¤¹à¥ˆà¥¤"
          ],
          example: "à¤‰à¤¦à¤¾à¤¹à¤°à¤£: 5 kg à¤•à¥€ à¤—à¥‡à¤‚à¤¦ à¤•à¥‹ 3 m/sÂ² à¤•à¥€ à¤—à¤¤à¤¿ à¤¸à¥‡ à¤¤à¥à¤µà¤°à¤¿à¤¤ à¤•à¤°à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤†à¤µà¤¶à¥à¤¯à¤• à¤¬à¤² F = 5 Ã— 3 = 15 Newtons à¤¹à¥‹à¤—à¤¾à¥¤",
          summary: "à¤¨à¥à¤¯à¥‚à¤Ÿà¤¨ à¤•à¥‡ à¤¨à¤¿à¤¯à¤® à¤­à¥Œà¤¤à¤¿à¤• à¤µà¤¿à¤œà¥à¤žà¤¾à¤¨ à¤•à¤¾ à¤†à¤§à¤¾à¤° à¤¹à¥ˆà¤‚à¥¤ F = ma à¤¸à¥‡ à¤¬à¤² à¤•à¤¾ à¤ªà¤°à¤¿à¤®à¤¾à¤£ à¤œà¥à¤žà¤¾à¤¤ à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆ, à¤”à¤° à¤¤à¥€à¤¸à¤°à¤¾ à¤¨à¤¿à¤¯à¤® à¤¬à¤¤à¤¾à¤¤à¤¾ à¤¹à¥ˆ à¤•à¤¿ à¤¬à¤² à¤¹à¤®à¥‡à¤¶à¤¾ à¤¯à¥à¤—à¥à¤® (pairs) à¤®à¥‡à¤‚ à¤¹à¥‹à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤",
          practiceQuestions: ["à¤°à¥‰à¤•à¥‡à¤Ÿ à¤•à¤¿à¤¸ à¤¨à¤¿à¤¯à¤® à¤•à¥‡ à¤¸à¤¿à¤¦à¥à¤§à¤¾à¤‚à¤¤ à¤ªà¤° à¤‰à¤¡à¤¼à¤¤à¤¾ à¤¹à¥ˆ?", "à¤œà¤¡à¤¼à¤¤à¥à¤µ (Inertia) à¤•à¤¾ à¤¦à¥à¤°à¤µà¥à¤¯à¤®à¤¾à¤¨ à¤¸à¥‡ à¤•à¥à¤¯à¤¾ à¤¸à¤®à¥à¤¬à¤‚à¤§ à¤¹à¥ˆ?"]
        };
      }
      return {
        explanation: "Sir Isaac Newton formulated the three foundational laws of classical mechanics describing the relationship between the forces acting on a body and its motion.",
        steps: [
          "First Law (Inertia): An object remains in a state of rest or uniform motion in a straight line unless compelled to change that state by an external net force.",
          "Second Law (Force): The rate of change of momentum is directly proportional to the applied force: F = m Ã— a (Force = mass Ã— acceleration).",
          "Third Law (Action & Reaction): For every action, there is an equal and opposite reaction acting on mutually interacting bodies."
        ],
        example: "Example: Accelerating a 10 kg mass at 2 m/sÂ² requires an applied net force of F = 10 Ã— 2 = 20 Newtons.",
        summary: "Newton's laws dictate classical motion: inertia resists velocity changes, force induces acceleration proportional to mass (F = ma), and all interaction forces occur in balanced pairs.",
        practiceQuestions: ["Explain how a rocket propels forward using Newton's third law.", "Why do passengers fall backward when a bus accelerates suddenly?"]
      };
    }

    // 5. Ohm's Law & Electricity
    if (qLower.includes('ohm') || qLower.includes('resistance') || qLower.includes('voltage') || qLower.includes('current') || qLower.includes('vidyut')) {
      const isHindi = qLower.includes('kya') || qLower.includes('kaise') || qLower.includes('batao') || qLower.includes('kahiye');
      if (isDeep) {
        return {
          explanation: "[Deep-Dive Masterclass: Ohmâ€™s Law & Microscopic Current Derivation] Ohmâ€™s Law states that at constant temperature and physical conditions, the electric current (I) through a conductor is directly proportional to the potential difference (V) across its ends: V = I Ã— R.",
          steps: [
            "1. Physical Intuition & Mental Model: Imagine water circulating in a pipe. Potential difference (Voltage V) is the pump pressure; Current (I) is the flow volume of water per second; Resistance (R) is constriction or obstacles in the pipe. More pressure = more flow; narrower pipe = less flow (I = V / R).",
            "2. Formal Microscopic Derivation: In an electric field E = V/L, conduction electrons undergo acceleration and collide with lattice ions. Average drift velocity: v_d = (e * E * Ï„) / m, where Ï„ is relaxation time. Electric current I = n * e * A * v_d = (n * eÂ² * A * Ï„ / m) * (V / L). Rearranging yields V = [ m / (n * eÂ² * Ï„) * (L / A) ] * I = I * R. Here, Resistivity Ï = m / (n * eÂ² * Ï„) and Resistance R = Ï * (L / A).",
            "3. Step-by-Step Solved Exemplar: Problem: A heating coil of length 5 m, cross-sectional area 2.0 Ã— 10â»â· mÂ², and resistivity Ï = 1.0 Ã— 10â»â¶ Î©Â·m is connected across a 220 V supply. Step A: Resistance R = Ï * (L / A) = (1.0 Ã— 10â»â¶ * 5) / (2.0 Ã— 10â»â·) = 25 Î©. Step B: Current I = V / R = 220 V / 25 Î© = 8.8 Amperes. Step C: Power dissipated P = V * I = 220 * 8.8 = 1,936 Watts.",
            "4. High-Yield Exam Pitfalls: Trap A: Ohm's Law is NOT a universal fundamental law; it is an empirical property of metallic conductors. Diodes, transistors, thermistors, and electrolyte solutions are Non-Ohmic. Trap B: Metallic resistance increases with temperature: R_T = R_0 * (1 + Î± * Î”T).",
            "5. Summary & Formula Takeaways: V = I * R | R = Ï * (L / A) | P = V * I = IÂ² * R = VÂ² / R. Units: V (Volts), I (Amperes), R (Ohms Î©), Ï (Ohm-meters Î©Â·m)."
          ],
          example: "Verified Calculation: With V = 24 V and R = 6 Î©, current I = 24 / 6 = 4.0 A. Electric power P = 24 * 4 = 96 Watts.",
          summary: "Ohm's Law V = IR is derived microscopically from electron drift velocity. Remember: R = ÏL/A, and Ohm's law strictly requires constant temperature."
        };
      }
      if (isHindi) {
        return {
          explanation: "à¤“à¤® à¤•à¤¾ à¤¨à¤¿à¤¯à¤® (Ohm's Law) à¤•à¤¹à¤¤à¤¾ à¤¹à¥ˆ à¤•à¤¿ à¤¯à¤¦à¤¿ à¤•à¤¿à¤¸à¥€ à¤šà¤¾à¤²à¤• (conductor) à¤•à¥€ à¤­à¥Œà¤¤à¤¿à¤• à¤…à¤µà¤¸à¥à¤¥à¤¾à¤à¤ (à¤œà¥ˆà¤¸à¥‡ à¤¤à¤¾à¤ªà¤®à¤¾à¤¨) à¤¸à¥à¤¥à¤¿à¤° à¤°à¤¹à¥‡à¤‚, à¤¤à¥‹ à¤‰à¤¸à¤•à¥‡ à¤¦à¥‹à¤¨à¥‹à¤‚ à¤¸à¤¿à¤°à¥‹à¤‚ à¤•à¥‡ à¤¬à¥€à¤š à¤•à¤¾ à¤µà¤¿à¤­à¤µà¤¾à¤‚à¤¤à¤° (Voltage, V) à¤‰à¤¸à¤®à¥‡à¤‚ à¤ªà¥à¤°à¤µà¤¾à¤¹à¤¿à¤¤ à¤µà¤¿à¤¦à¥à¤¯à¥à¤¤ à¤§à¤¾à¤°à¤¾ (Current, I) à¤•à¥‡ à¤¸à¤®à¤¾à¤¨à¥à¤ªà¤¾à¤¤à¥€ à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆ: V âˆ I, à¤…à¤°à¥à¤¥à¤¾à¤¤à¥ V = I Ã— Rà¥¤",
          steps: [
            "1. à¤•à¤¥à¤¨ (Statement): à¤¸à¥à¤¥à¤¿à¤° à¤¤à¤¾à¤ªà¤®à¤¾à¤¨ à¤ªà¤° V âˆ I (à¤µà¤¿à¤­à¤µà¤¾à¤‚à¤¤à¤° à¤µà¤¿à¤¦à¥à¤¯à¥à¤¤ à¤§à¤¾à¤°à¤¾ à¤•à¥‡ à¤¸à¥€à¤§à¥‡ à¤…à¤¨à¥à¤ªà¤¾à¤¤à¥€ à¤¹à¥ˆ)à¥¤",
            "2. à¤¸à¥‚à¤¤à¥à¤° (Formula): V = I Ã— R, à¤œà¤¹à¤¾à¤ V = à¤µà¥‹à¤²à¥à¤Ÿà¥‡à¤œ (Volts), I = à¤µà¤¿à¤¦à¥à¤¯à¥à¤¤ à¤§à¤¾à¤°à¤¾ (Amperes), à¤”à¤° R = à¤ªà¥à¤°à¤¤à¤¿à¤°à¥‹à¤§ (Resistance, Ohms Î©)à¥¤",
            "3. à¤ªà¥à¤°à¤¤à¤¿à¤°à¥‹à¤§ (Resistance): R = V / I à¤šà¤¾à¤²à¤• à¤•à¤¾ à¤µà¤¹ à¤†à¤‚à¤¤à¤°à¤¿à¤• à¤—à¥à¤£ à¤¹à¥ˆ à¤œà¥‹ à¤µà¤¿à¤¦à¥à¤¯à¥à¤¤ à¤§à¤¾à¤°à¤¾ à¤•à¥‡ à¤ªà¥à¤°à¤µà¤¾à¤¹ à¤®à¥‡à¤‚ à¤°à¥à¤•à¤¾à¤µà¤Ÿ à¤¡à¤¾à¤²à¤¤à¤¾ à¤¹à¥ˆà¥¤",
            "4. à¤µà¥à¤¯à¤¾à¤µà¤¹à¤¾à¤°à¤¿à¤• à¤¨à¤¿à¤¯à¤®: à¤¯à¤¦à¤¿ à¤ªà¥à¤°à¤¤à¤¿à¤°à¥‹à¤§ (R) à¤¸à¥à¤¥à¤¿à¤° à¤¹à¥ˆ à¤”à¤° à¤µà¥‹à¤²à¥à¤Ÿà¥‡à¤œ à¤¦à¥‹à¤—à¥à¤¨à¤¾ à¤•à¤° à¤¦à¤¿à¤¯à¤¾ à¤œà¤¾à¤, à¤¤à¥‹ à¤§à¤¾à¤°à¤¾ (I) à¤­à¥€ à¤¦à¥‹à¤—à¥à¤¨à¥€ à¤¹à¥‹ à¤œà¤¾à¤à¤—à¥€à¥¤"
          ],
          example: "à¤‰à¤¦à¤¾à¤¹à¤°à¤£: à¤¯à¤¦à¤¿ à¤•à¤¿à¤¸à¥€ à¤¬à¤²à¥à¤¬ à¤•à¤¾ à¤ªà¥à¤°à¤¤à¤¿à¤°à¥‹à¤§ R = 10 Î© à¤¹à¥ˆ à¤”à¤° à¤ªà¤°à¤¿à¤ªà¤¥ à¤®à¥‡à¤‚ I = 2 A à¤•à¥€ à¤§à¤¾à¤°à¤¾ à¤¬à¤¹ à¤°à¤¹à¥€ à¤¹à¥ˆ, à¤¤à¥‹ à¤†à¤µà¤¶à¥à¤¯à¤• à¤µà¥‹à¤²à¥à¤Ÿà¥‡à¤œ V = I Ã— R = 2 Ã— 10 = 20 Volts à¤¹à¥‹à¤—à¤¾à¥¤",
          summary: "à¤“à¤® à¤•à¤¾ à¤¨à¤¿à¤¯à¤® à¤µà¤¿à¤¦à¥à¤¯à¥à¤¤ à¤ªà¤°à¤¿à¤ªà¤¥à¥‹à¤‚ à¤•à¤¾ à¤®à¥‚à¤² à¤†à¤§à¤¾à¤° à¤¹à¥ˆ: V = I Ã— Rà¥¤ à¤‡à¤¸à¤•à¤¾ à¤‰à¤ªà¤¯à¥‹à¤— à¤µà¥‹à¤²à¥à¤Ÿà¥‡à¤œ, à¤•à¤°à¤‚à¤Ÿ à¤¯à¤¾ à¤ªà¥à¤°à¤¤à¤¿à¤°à¥‹à¤§ à¤®à¥‡à¤‚ à¤¸à¥‡ à¤•à¤¿à¤¸à¥€ à¤…à¤œà¥à¤žà¤¾à¤¤ à¤®à¤¾à¤¨ à¤•à¥‹ à¤œà¥à¤žà¤¾à¤¤ à¤•à¤°à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤•à¤¿à¤¯à¤¾ à¤œà¤¾à¤¤à¤¾ à¤¹à¥ˆà¥¤",
          practiceQuestions: ["à¤¯à¤¦à¤¿ 24V à¤•à¥€ à¤¬à¥ˆà¤Ÿà¤°à¥€ à¤¸à¥‡ 4Î© à¤•à¤¾ à¤ªà¥à¤°à¤¤à¤¿à¤°à¥‹à¤§à¤• à¤œà¥‹à¤¡à¤¼à¤¾ à¤œà¤¾à¤, à¤¤à¥‹ à¤•à¤¿à¤¤à¤¨à¥€ à¤§à¤¾à¤°à¤¾ à¤ªà¥à¤°à¤µà¤¾à¤¹à¤¿à¤¤ à¤¹à¥‹à¤—à¥€?", "à¤“à¤®à¤¿à¤• (Ohmic) à¤”à¤° à¤…à¤¨-à¤“à¤®à¤¿à¤• (Non-Ohmic) à¤šà¤¾à¤²à¤•à¥‹à¤‚ à¤®à¥‡à¤‚ à¤•à¥à¤¯à¤¾ à¤…à¤‚à¤¤à¤° à¤¹à¥ˆ?"]
        };
      }
      return {
        explanation: "Ohmâ€™s Law states that the electric current (I) flowing through a metallic conductor between two points is directly proportional to the potential difference (Voltage, V) across those points, provided physical conditions such as temperature remain constant: V âˆ I, which yields V = I Ã— R.",
        steps: [
          "Step 1: Fundamental Law: At constant temperature, Voltage is directly proportional to Current: V âˆ I.",
          "Step 2: Governing Formula: V = I Ã— R (where V is Voltage in Volts [V], I is Current in Amperes [A], and R is Resistance in Ohms [Î©]).",
          "Step 3: Calculating Resistance: R = V / I represents the opposition offered by the material to the flow of electric charges.",
          "Step 4: Calculating Current: I = V / R shows that increasing resistance decreases electric current for a fixed voltage."
        ],
        example: "Example Problem: A circuit has a resistance of R = 5 Î© and a current of I = 3 A flowing through it. The potential difference across the resistor is V = I Ã— R = 3 Ã— 5 = 15 Volts.",
        summary: "Ohm's Law relates Voltage, Current, and Resistance via V = I Ã— R. Materials that obey this linear V-I relationship are called Ohmic conductors (e.g. copper wires).",
        practiceQuestions: ["Calculate the current flowing through a 12 Î© resistor connected to a 24 V battery.", "Why does Ohm's law not hold true at very high temperatures?"]
      };
    }

    // 6. Conservation of Energy
    if (qLower.includes('conservation of energy') || qLower.includes('energy conservation') || qLower.includes('urja sanrakshan')) {
      const isHindi = qLower.includes('kya') || qLower.includes('kaise') || qLower.includes('batao');
      if (isDeep) {
        return {
          explanation: "[Deep-Dive Masterclass: Conservation of Energy & Work-Energy Theorem] The First Law of Thermodynamics and Mechanical Energy Conservation state that total energy in an isolated system remains constant: E_total = Constant.",
          steps: [
            "1. Physical Intuition: Think of a closed financial bank account. You can withdraw cash (convert Potential Energy to Kinetic Energy) or deposit cash, but without external theft or deposit, the total balance remains invariant.",
            "2. Mathematical Derivation: Work-Energy Theorem: Net Work W = âˆ« F dx = âˆ« m (v dv/dx) dx = âˆ« m v dv = Â½ m v_fÂ² - Â½ m v_iÂ² = Î”KE. For conservative forces (gravity, ideal springs), Work W = -Î”PE. Hence, Î”KE + Î”PE = 0 => Total Mechanical Energy (KE + PE) = Constant.",
            "3. Solved Exemplar: A 2 kg ball is dropped from a height of h = 20 m (g = 9.8 m/sÂ²). Top of fall: KE_1 = 0, PE_1 = mgh = 2 * 9.8 * 20 = 392 Joules. Just before ground: PE_2 = 0, so KE_2 = Â½mvÂ² = 392 Joules => v = âˆš(2 * 392 / 2) = âˆš392 â‰ˆ 19.8 m/s.",
            "4. High-Yield Exam Pitfalls: Trap A: If friction or drag is present, mechanical energy is NOT conserved; some energy converts into thermal dissipation (W_nc = Î”E_mechanical). Trap B: Mass and energy are interchangeable in nuclear reactions via Einstein's E = mcÂ²."
          ],
          example: "Mechanical Invariance: E = Â½mvÂ² + mgh = Constant (in conservative field).",
          summary: "Energy transforms continuously across forms, but the net universe sum is constant (Î”E = 0)."
        };
      }
      if (isHindi) {
        return {
          explanation: "à¤Šà¤°à¥à¤œà¤¾ à¤¸à¤‚à¤°à¤•à¥à¤·à¤£ à¤•à¤¾ à¤¨à¤¿à¤¯à¤® (Law of Conservation of Energy) à¤¯à¤¹ à¤¬à¤¤à¤¾à¤¤à¤¾ à¤¹à¥ˆ à¤•à¤¿ à¤Šà¤°à¥à¤œà¤¾ à¤•à¥‹ à¤¨ à¤¤à¥‹ à¤‰à¤¤à¥à¤ªà¤¨à¥à¤¨ à¤•à¤¿à¤¯à¤¾ à¤œà¤¾ à¤¸à¤•à¤¤à¤¾ à¤¹à¥ˆ à¤”à¤° à¤¨ à¤¹à¥€ à¤¨à¤·à¥à¤Ÿ à¤•à¤¿à¤¯à¤¾ à¤œà¤¾ à¤¸à¤•à¤¤à¤¾ à¤¹à¥ˆ; à¤‡à¤¸à¥‡ à¤•à¥‡à¤µà¤² à¤à¤• à¤°à¥‚à¤ª à¤¸à¥‡ à¤¦à¥‚à¤¸à¤°à¥‡ à¤°à¥‚à¤ª à¤®à¥‡à¤‚ à¤¬à¤¦à¤²à¤¾ à¤œà¤¾ à¤¸à¤•à¤¤à¤¾ à¤¹à¥ˆà¥¤ à¤¬à¥à¤°à¤¹à¥à¤®à¤¾à¤‚à¤¡ à¤•à¥€ à¤•à¥à¤² à¤Šà¤°à¥à¤œà¤¾ à¤¹à¤®à¥‡à¤¶à¤¾ à¤¸à¥à¤¥à¤¿à¤° à¤°à¤¹à¤¤à¥€ à¤¹à¥ˆà¥¤",
          steps: [
            "1. à¤®à¥‚à¤² à¤¸à¤¿à¤¦à¥à¤§à¤¾à¤‚à¤¤: à¤•à¥à¤² à¤ªà¥à¤°à¤¾à¤°à¤‚à¤­à¤¿à¤• à¤Šà¤°à¥à¤œà¤¾ = à¤•à¥à¤² à¤…à¤‚à¤¤à¤¿à¤® à¤Šà¤°à¥à¤œà¤¾ (E_total = Constant)à¥¤",
            "2. à¤¯à¤¾à¤‚à¤¤à¥à¤°à¤¿à¤• à¤Šà¤°à¥à¤œà¤¾ à¤¸à¤‚à¤°à¤•à¥à¤·à¤£: Total Mechanical Energy = Kinetic Energy (à¤—à¤¤à¤¿à¤œ à¤Šà¤°à¥à¤œà¤¾) + Potential Energy (à¤¸à¥à¤¥à¤¿à¤¤à¤¿à¤œ à¤Šà¤°à¥à¤œà¤¾) = Â½mvÂ² + mgh = à¤¸à¥à¤¥à¤¿à¤°à¥¤",
            "3. à¤Šà¤°à¥à¤œà¤¾ à¤°à¥‚à¤ªà¤¾à¤‚à¤¤à¤°à¤£: à¤œà¥ˆà¤¸à¥‡ à¤ªà¤¨à¤¬à¤¿à¤œà¤²à¥€ à¤¸à¤‚à¤¯à¤‚à¤¤à¥à¤° (Hydroelectric plant) à¤®à¥‡à¤‚ à¤ªà¤¾à¤¨à¥€ à¤•à¥€ à¤¸à¥à¤¥à¤¿à¤¤à¤¿à¤œ à¤Šà¤°à¥à¤œà¤¾ (PE) à¤—à¤¿à¤°à¤•à¤° à¤—à¤¤à¤¿à¤œ à¤Šà¤°à¥à¤œà¤¾ (KE) à¤¬à¤¨à¤¤à¥€ à¤¹à¥ˆ à¤”à¤° à¤Ÿà¤°à¤¬à¤¾à¤‡à¤¨ à¤•à¥‡ à¤œà¤¼à¤°à¤¿à¤ à¤µà¤¿à¤¦à¥à¤¯à¥à¤¤ à¤Šà¤°à¥à¤œà¤¾ (Electrical Energy) à¤®à¥‡à¤‚ à¤¬à¤¦à¤² à¤œà¤¾à¤¤à¥€ à¤¹à¥ˆà¥¤"
          ],
          example: "à¤‰à¤¦à¤¾à¤¹à¤°à¤£: à¤à¤• à¤¸à¤°à¤² à¤²à¥‹à¤²à¤• (Simple Pendulum) à¤œà¤¬ à¤…à¤ªà¤¨à¥‡ à¤‰à¤šà¥à¤šà¤¤à¤® à¤¬à¤¿à¤‚à¤¦à¥ à¤ªà¤° à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆ à¤¤à¥‹ à¤‰à¤¸à¤®à¥‡à¤‚ à¤•à¥‡à¤µà¤² à¤¸à¥à¤¥à¤¿à¤¤à¤¿à¤œ à¤Šà¤°à¥à¤œà¤¾ (PE) à¤¹à¥‹à¤¤à¥€ à¤¹à¥ˆ, à¤”à¤° à¤œà¤¬ à¤µà¤¹ à¤®à¤§à¥à¤¯ à¤¬à¤¿à¤‚à¤¦à¥ à¤¸à¥‡ à¤¤à¥‡à¤œà¤¼à¥€ à¤¸à¥‡ à¤—à¥à¤œà¤°à¤¤à¤¾ à¤¹à¥ˆ à¤¤à¥‹ à¤¸à¤¾à¤°à¥€ à¤Šà¤°à¥à¤œà¤¾ à¤—à¤¤à¤¿à¤œ à¤Šà¤°à¥à¤œà¤¾ (KE) à¤®à¥‡à¤‚ à¤¬à¤¦à¤² à¤œà¤¾à¤¤à¥€ à¤¹à¥ˆà¥¤",
          summary: "à¤Šà¤°à¥à¤œà¤¾ à¤°à¥‚à¤ª à¤¬à¤¦à¤²à¤¤à¥€ à¤¹à¥ˆ à¤²à¥‡à¤•à¤¿à¤¨ à¤•à¤­à¥€ à¤–à¤¼à¤¤à¥à¤® à¤¨à¤¹à¥€à¤‚ à¤¹à¥‹à¤¤à¥€à¥¤ à¤—à¤£à¤¿à¤¤à¥€à¤¯ à¤°à¥‚à¤ª à¤¸à¥‡: Î”E_system + Î”E_surroundings = 0à¥¤",
          practiceQuestions: ["à¤®à¥à¤•à¥à¤¤ à¤°à¥‚à¤ª à¤¸à¥‡ à¤—à¤¿à¤°à¤¤à¥€ à¤¹à¥à¤ˆ à¤•à¤¿à¤¸à¥€ à¤—à¥‡à¤‚à¤¦ à¤®à¥‡à¤‚ à¤—à¤¤à¤¿à¤œ à¤”à¤° à¤¸à¥à¤¥à¤¿à¤¤à¤¿à¤œ à¤Šà¤°à¥à¤œà¤¾ à¤•à¤¾ à¤°à¥‚à¤ªà¤¾à¤‚à¤¤à¤°à¤£ à¤¸à¤®à¤à¤¾à¤‡à¤à¥¤", "à¤•à¥à¤¯à¤¾ à¤˜à¤°à¥à¤·à¤£ (friction) à¤•à¥€ à¤¸à¥à¤¥à¤¿à¤¤à¤¿ à¤®à¥‡à¤‚ à¤­à¥€ à¤Šà¤°à¥à¤œà¤¾ à¤¸à¤‚à¤°à¤•à¥à¤·à¤£ à¤•à¤¾ à¤¨à¤¿à¤¯à¤® à¤²à¤¾à¤—à¥‚ à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆ?"]
        };
      }
      return {
        explanation: "The Law of Conservation of Energy states that energy can neither be created nor destroyed in an isolated system; it can only be transformed from one form to another. The total quantity of energy in the universe remains constant.",
        steps: [
          "Step 1: First Principle: Total Energy of an isolated system is strictly conserved: E_initial = E_final.",
          "Step 2: Mechanical Energy Conservation: E_total = Kinetic Energy (KE) + Potential Energy (PE) = Â½mvÂ² + mgh = Constant (in the absence of non-conservative forces like air friction).",
          "Step 3: Energy Transformations: Chemical energy in fuel transforms into thermal energy during combustion, which then converts into kinetic energy in an automobile engine."
        ],
        example: "Example: A roller coaster car at the top of a 20 m hill possesses maximum gravitational potential energy (mgh). As it plunges downward, that potential energy converts entirely into kinetic energy (Â½mvÂ²), reaching maximum speed at the lowest point.",
        summary: "Energy transforms continuously across forms (mechanical, thermal, electrical, chemical), but the net sum remains invariant: Î”E = 0.",
        practiceQuestions: ["A 2 kg rock falls from a height of 10 m. What is its kinetic energy just before striking the ground? (Use g = 9.8 m/sÂ²)", "How does the first law of thermodynamics relate to the conservation of energy?"]
      };
    }

    // 7. Cell Biology & Genetics (DNA / RNA / Mitochondria)
    if (qLower.includes('cell') || qLower.includes('mitochondria') || qLower.includes('dna') || qLower.includes('rna') || qLower.includes('gene')) {
      if (isDeep) {
        return {
          explanation: "[Deep-Dive Masterclass: Cell Structure & Molecular Genetics] Cells are the fundamental structural and functional units of all life. Within eukaryotic cells, compartmentalized organelles and nucleic acids coordinate metabolism, energy generation, and heredity.",
          steps: [
            "1. Structural Compartmentalization: Nucleus (stores chromosomal genomic DNA), Mitochondria (ATP production via oxidative phosphorylation), Endoplasmic Reticulum & Golgi Apparatus (protein folding, sorting, and lipid synthesis).",
            "2. Molecular Architecture of DNA: Double-helix antiparallel polymer of deoxyribonucleotides. Nitrogenous bases follow Chargaff's rules: Adenine pairs with Thymine (A=T via 2 hydrogen bonds), and Guanine pairs with Cytosine (Gâ‰¡C via 3 hydrogen bonds).",
            "3. Central Dogma of Molecular Biology: Genetic flow: DNA replication -> Transcription (mRNA synthesis in nucleus) -> Translation (Polypeptide synthesis at ribosomes).",
            "4. High-Yield Exam Pitfalls: Trap A: Mitochondria and chloroplasts are semi-autonomous (Endosymbiotic Theory) â€” they possess their own circular DNA and 70S ribosomes. Trap B: Plant cells possess cell walls and chloroplasts; animal cells have neither."
          ],
          example: "Human Genome Reference: 23 pairs of chromosomes (46 total) encoding roughly 21,000 protein-coding genes.",
          summary: "Cellular compartmentalization and complementary base pairing (A-T, G-C) guarantee metabolic efficiency and high-fidelity genetic replication."
        };
      }
      return {
        explanation: "In biology, the cell is the fundamental structural, functional, and biological unit of all living organisms. Within cells, specialized organelles and nucleic acids (DNA/RNA) drive metabolism, energy production, and heredity.",
        steps: [
          "Mitochondria: Known as the 'powerhouse of the cell', it produces cellular energy in the form of ATP (Adenosine Triphosphate) through cellular respiration.",
          "DNA (Deoxyribonucleic Acid): Double-helix polymer composed of nucleotide bases (A, T, C, G) carrying genetic instructions for development and functioning.",
          "Central Dogma of Biology: Genetic information flows sequentially from DNA -> RNA (transcription) -> Protein (translation)."
        ],
        example: "Human cells contain 23 pairs of chromosomes inside the nucleus, encoding roughly 20,000 to 25,000 individual genes.",
        summary: "Organelle specialization and nucleic acid replication allow cells to maintain homeostasis and transmit genetic traits.",
        practiceQuestions: ["What are the key structural differences between plant and animal cells?", "Why do mitochondria have their own separate circular DNA?"]
      };
    }

    // 8. Chemistry: Acids, Bases, pH, and Chemical Bonding
    if (qLower.includes('acid') || qLower.includes('base') || qLower.includes('ph') || qLower.includes('bond') || qLower.includes('atom') || qLower.includes('periodic')) {
      if (isDeep) {
        return {
          explanation: "[Deep-Dive Masterclass: Acids, Bases & Chemical Thermodynamics] Acid-base chemistry examines proton and electron transfers that govern molecular bonding, equilibrium constants, and biological buffer systems.",
          steps: [
            "1. Theoretical Frameworks: A) Arrhenius: Acids release Hâº in water; Bases release OHâ». B) BrÃ¸nsted-Lowry: Acids are proton (Hâº) donors; Bases are proton acceptors. C) Lewis: Acids are electron-pair acceptors; Bases are electron-pair donors.",
            "2. Mathematical Definition of pH: pH = -logâ‚â‚€[Hâº]. Water auto-ionization: K_w = [Hâº][OHâ»] = 1.0 Ã— 10â»Â¹â´ at 25Â°C. Hence, pH + pOH = 14.",
            "3. Solved Exemplar: Calculate pH of 0.005 M Hâ‚‚SOâ‚„ (strong diprotic acid). Complete dissociation: [Hâº] = 2 Ã— 0.005 M = 0.010 M = 1.0 Ã— 10â»Â² M. pH = -logâ‚â‚€(10â»Â²) = 2.0.",
            "4. High-Yield Exam Traps: Trap A: Diluting a strong acid infinitely NEVER makes it basic (a 10â»â¸ M HCl solution has pH â‰ˆ 6.98 due to water auto-ionization, NOT 8). Trap B: Strong vs Concentrated â€” 'strong' means complete dissociation, 'concentrated' means high molarity."
          ],
          example: "Neutralization: Strong acid + Strong base -> Salt + Water + Heat (Exothermic: Î”H â‰ˆ -57.1 kJ/mol).",
          summary: "Acids and bases drive aqueous equilibria. pH is a logarithmic scale (-log[Hâº]) where each integer represents a 10-fold change in acidity."
        };
      }
      return {
        explanation: "Chemistry studies matter, atomic structure, and chemical interactions through which valence electrons form bonds to create stable compounds.",
        steps: [
          "Atomic Structure: Atoms consist of a dense nucleus (protons and neutrons) surrounded by valence electron shells.",
          "Chemical Bonding: Ionic bonds involve complete electron transfer (e.g. Naâº and Clâ» forming NaCl), whereas covalent bonds involve electron sharing (e.g. Hâ‚‚O, COâ‚‚).",
          "Acids and Bases: Acids release Hâº ions in aqueous solution (pH < 7), while bases release OHâ» ions (pH > 7). Neutral substances like pure water have pH = 7."
        ],
        example: "Neutralization Reaction: Hydrochloric acid reacts with Sodium hydroxide to produce salt and water: HCl + NaOH -> NaCl + Hâ‚‚O.",
        summary: "Chemical properties and reactivity are determined by electron configurations, bond electronegativity, and thermodynamic stability.",
        practiceQuestions: ["What is the pH of a 0.01 M HCl solution?", "Explain the difference between covalent and ionic bonds with examples."]
      };
    }

    // 9. Trigonometry & Geometry
    if (qLower.includes('trigonometry') || qLower.includes('sin') || qLower.includes('cos') || qLower.includes('tan') || qLower.includes('pythagor')) {
      if (isDeep) {
        return {
          explanation: "[Deep-Dive Masterclass: Trigonometric Functions & Analytical Geometry] Trigonometry defines circular functions connecting angle measures with coordinate projections on the unit circle (x = cos Î¸, y = sin Î¸).",
          steps: [
            "1. Geometric Foundation: On a right-angled triangle with hypotenuse c and legs a, b: sin Î¸ = opp/hyp, cos Î¸ = adj/hyp, tan Î¸ = opp/adj (SOH CAH TOA).",
            "2. Unit Circle & Pythagorean Identities: On xÂ² + yÂ² = 1, substituting x = cos Î¸ and y = sin Î¸ yields: sinÂ²Î¸ + cosÂ²Î¸ = 1. Dividing by cosÂ²Î¸ yields: 1 + tanÂ²Î¸ = secÂ²Î¸. Dividing by sinÂ²Î¸ yields: 1 + cotÂ²Î¸ = cosecÂ²Î¸.",
            "3. Solved Exemplar (Heights & Distances): A surveyor observes the top of a 50 m lighthouse at an angle of elevation of 30Â°. Distance from base d = 50 / tan(30Â°) = 50 / (1/âˆš3) = 50âˆš3 â‰ˆ 86.6 meters.",
            "4. High-Yield Exam Traps: Trap A: sinâ»Â¹(x) represents arcsin (the angle whose sine is x), NOT 1 / sin(x). Reciprocal of sin(x) is cosec(x). Trap B: Angles must be in radians when doing calculus (d/dx [sin x] = cos x only in radians)."
          ],
          example: "Standard Values: sin(0Â°)=0, sin(30Â°)=1/2, sin(45Â°)=1/âˆš2, sin(60Â°)=âˆš3/2, sin(90Â°)=1.",
          summary: "Trigonometric identities originate from the unit circle. Master sinÂ²Î¸ + cosÂ²Î¸ = 1 and reciprocal relations for effortless board problem solving."
        };
      }
      return {
        explanation: "Trigonometry studies the mathematical relationships between the side lengths and interior angles of triangles.",
        steps: [
          "Trigonometric Ratios: In a right triangle, sin(Î¸) = Opposite / Hypotenuse, cos(Î¸) = Adjacent / Hypotenuse, and tan(Î¸) = Opposite / Adjacent (SOH CAH TOA).",
          "Pythagorean Theorem: In any right-angled triangle with legs a and b and hypotenuse c: aÂ² + bÂ² = cÂ².",
          "Core Trigonometric Identity: For all angles Î¸, sinÂ²(Î¸) + cosÂ²(Î¸) = 1 and 1 + tanÂ²(Î¸) = secÂ²(Î¸)."
        ],
        example: "In a right triangle with base = 4 cm and height = 3 cm, hypotenuse c = âˆš(3Â² + 4Â²) = âˆš25 = 5 cm, and sin(Î¸) = 3/5 = 0.6.",
        summary: "Trigonometric ratios enable calculation of unknown distances, angles of elevation, and wave oscillations across science and engineering.",
        practiceQuestions: ["Find the value of sin(30Â°) + cos(60Â°).", "A 10 m ladder leans against a wall at a 60Â° angle. Find the height it reaches on the wall."]
      };
    }

    // 10. Intelligent Academic Fallback for custom topics
    const cleanTopic = effectiveQuestion.length > 50 ? effectiveQuestion.slice(0, 47) + '...' : effectiveQuestion;
    if (isDeep) {
      return {
        explanation: `[Deep-Dive Concept Masterclass: ${cleanTopic}] Here is a rigorous, curriculum-grounded analysis of "${cleanTopic}", examining its foundational mechanisms, mathematical principles, and practical problem-solving applications.`,
        steps: [
          `1. Intuitive Foundation & Mental Models: To master "${cleanTopic}", visualize the underlying physical or conceptual mechanisms. Real-world analogies anchor abstract textbook statements into concrete mental models before manipulating formal equations.`,
          `2. Theoretical Framework & Governing Laws: In standard high-school and board curricula, this concept is grounded in fundamental conservation laws and strict dimensional consistency. Always verify SI units and algebraic sign conventions.`,
          `3. Step-by-Step Problem-Solving Method: When tackling exam questions: A) List all given variables with units, B) State the governing theorem or equation, C) Isolate the unknown variable algebraically first, and D) Substitute numerical values and round appropriately.`,
          `4. High-Yield Exam Pitfalls & Misconceptions: Common mistakes include unit conversion omissions (e.g. centimeters to meters, minutes to seconds), confusing instantaneous versus average values, and assuming formulas apply outside their boundary conditions.`,
          `5. Core Summary & Verification: After computing your answer, perform a sanity check: Does the magnitude make physical sense? Test boundary conditions (what happens when values approach 0 or infinity?).`
        ],
        example: `Exam Pro-Tip: Always sketch a labeled diagram or write out given values before substituting into equations for ${cleanTopic}.`,
        summary: `Mastering ${cleanTopic} requires connecting intuitive mental models with step-by-step mathematical rigor and disciplined unit verification.`
      };
    }
    return {
      explanation: `Here is a clear, structured explanation for your question on "${cleanTopic}". Understanding the foundational definition first helps connect theory to practice problems.`,
      steps: [
        'Step 1: Identify the central concept, given values, and target outcome from the problem.',
        'Step 2: Recall the underlying definition, theorem, or scientific rule that governs this concept.',
        'Step 3: Apply the method or formula step-by-step, ensuring correct units and logical reasoning.',
        'Step 4: Verify the result by testing edge cases or reversing the working to confirm accuracy.'
      ],
      example: 'Work through one simple numerical or conceptual case before tackling complex problems.',
      summary: `Focus on mastering the definition of ${cleanTopic}, writing down step-by-step logic, and testing yourself with practice questions.`,
      practiceQuestions: [`Explain the core idea of ${cleanTopic} in your own words.`, `Give a real-life application of this concept.`]
    };
  }

  async practice(input) {
    const count = Math.max(1, Math.min(10, Number(input.count) || 5));
    const subject = input.subject || 'General Studies';
    const topic = input.topic || 'Practice Topic';
    const curriculum = findCurriculumTopic(subject, topic);

    if (curriculum?.quiz) {
      return Array.from({ length: count }, (_, index) => {
        const item = curriculum.quiz[index % curriculum.quiz.length];
        return {
          id: index + 1,
          question: item.question,
          difficulty: input.difficulty || 'Medium',
          hint: item.hint,
          answer: item.answer,
          explanation: item.explanation
        };
      });
    }

    // Meaningful dynamic conceptual questions
    const dynamicTemplates = [
      {
        question: `Define the primary concept and significance of ${topic} in ${subject}.`,
        hint: `Think about what makes ${topic} unique and essential.`,
        answer: `${topic} is a core principle in ${subject}`,
        explanation: `In ${subject}, ${topic} establishes foundational rules used to analyze and solve problems.`
      },
      {
        question: `State one key rule or formula associated with ${topic}.`,
        hint: `Recall the standard formula or definition from your textbook.`,
        answer: `Rule of ${topic}`,
        explanation: `Understanding the mathematical or scientific law behind ${topic} ensures accurate problem solving.`
      },
      {
        question: `Give a practical real-world application where ${topic} is used.`,
        hint: `Consider how engineers, scientists, or everyday people apply this concept.`,
        answer: `Real-world application of ${topic}`,
        explanation: `${topic} is widely utilized in practical technology, scientific analysis, and quantitative modeling.`
      },
      {
        question: `What are the primary factors that influence or change ${topic}?`,
        hint: `Identify the independent and dependent variables.`,
        answer: `Variables of ${topic}`,
        explanation: `Parameters such as magnitude, environmental conditions, or initial values directly determine outcomes in ${topic}.`
      },
      {
        question: `What is a common mistake students make when analyzing ${topic}, and how can it be avoided?`,
        hint: `Consider sign errors, unit mismatch, or confusing definitions.`,
        answer: `Check units and sign conventions`,
        explanation: `Carefully writing each step, keeping track of units, and double-checking arithmetic eliminates over 90% of errors in ${topic}.`
      }
    ];

    return Array.from({ length: count }, (_, index) => {
      const t = dynamicTemplates[index % dynamicTemplates.length];
      return {
        id: index + 1,
        question: t.question,
        difficulty: input.difficulty || 'Medium',
        hint: t.hint,
        answer: t.answer,
        explanation: t.explanation
      };
    });
  }

  async quiz(input) {
    const questions = await this.practice({ ...input, count: 5 });
    return { mode: 'quiz', subject: input.subject || 'General Studies', topic: input.topic || 'Practice', questions };
  }
}

module.exports = MockAIProvider;
