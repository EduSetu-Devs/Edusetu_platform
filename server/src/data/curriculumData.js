/**
 * K-12 Curriculum Knowledge Base for structured educational fallbacks.
 */
const CURRICULUM_DATA = {
  mathematics: {
    algebra: {
      plan: [
        { activity: 'Algebraic Expressions & Like Terms', description: 'Understand variables, constants, and coefficients. Practice identifying and combining like terms (e.g., 3x + 5x - 2 = 8x - 2).' },
        { activity: 'Solving Linear Equations (One & Two Steps)', description: 'Master inverse operations to isolate the unknown variable. Solve equations of the form ax + b = c (e.g., 2x + 7 = 19).' },
        { activity: 'Distributive Property & Parentheses', description: 'Expand expressions using a(b + c) = ab + ac. Practice multi-step equations with variables on both sides (e.g., 3(x - 2) = x + 8).' },
        { activity: 'Word Problems & Algebraic Modeling', description: 'Translate real-world English statements into algebraic equations (age problems, perimeter, cost and rate problems).' },
        { activity: 'Factoring, Formulas & Self-Assessment', description: 'Practice common factoring, difference of squares aÂ² - bÂ² = (a-b)(a+b), and take a timed self-check quiz.' }
      ],
      quiz: [
        { question: 'Solve for x: 2x + 6 = 16', answer: '5', hint: 'Subtract 6 from 16, then divide by 2.', explanation: '2x + 6 = 16 => 2x = 10 => x = 10 / 2 = 5.' },
        { question: 'If 3x - 4 = 11, what is the value of x?', answer: '5', hint: 'Add 4 to 11 first.', explanation: '3x - 4 = 11 => 3x = 15 => x = 15 / 3 = 5.' },
        { question: 'Simplify 5x + 8 - 2x + 3. What is the coefficient of x?', answer: '3', hint: 'Combine like terms 5x - 2x.', explanation: '(5x - 2x) + (8 + 3) = 3x + 11. The coefficient of x is 3.' },
        { question: 'Solve for y: 4y = 2y + 14', answer: '7', hint: 'Subtract 2y from 4y first.', explanation: '4y - 2y = 14 => 2y = 14 => y = 14 / 2 = 7.' },
        { question: 'Find x: x / 3 + 2 = 6', answer: '12', hint: 'Subtract 2 from 6, then multiply by 3.', explanation: 'x / 3 = 6 - 2 = 4 => x = 4 * 3 = 12.' }
      ]
    },
    geometry: {
      plan: [
        { activity: 'Lines, Angles & Transversals', description: 'Review complementary, supplementary, and vertically opposite angles. Identify alternate interior and corresponding angles.' },
        { activity: 'Triangle Properties & Angle Sum', description: 'Explore properties of triangles. Verify that the sum of interior angles in any triangle is always 180 degrees.' },
        { activity: 'The Pythagorean Theorem', description: 'Apply aÂ² + bÂ² = cÂ² in right-angled triangles to find hypotenuse and leg lengths in real-world scenarios.' },
        { activity: 'Circles: Circumference & Area', description: 'Use C = 2Ï€r and A = Ï€rÂ² to calculate boundary lengths and surface areas of circles and sectors.' },
        { activity: 'Perimeter, Area & Composite Shapes', description: 'Calculate area of composite 2D shapes (rectangles, triangles, trapezoids) and review formula cheat sheets.' }
      ],
      quiz: [
        { question: 'In a right-angled triangle, if base = 3 and height = 4, what is the hypotenuse?', answer: '5', hint: 'Use Pythagoras theorem: 3Â² + 4Â² = cÂ².', explanation: 'cÂ² = 9 + 16 = 25 => c = âˆš25 = 5.' },
        { question: 'What is the sum of interior angles of a triangle in degrees?', answer: '180', hint: 'Every triangle has this constant angle sum.', explanation: 'The interior angle sum of any triangle on a plane is strictly 180Â°.' },
        { question: 'If two angles of a triangle are 50Â° and 60Â°, what is the third angle in degrees?', answer: '70', hint: 'Subtract (50 + 60) from 180.', explanation: '180 - (50 + 60) = 180 - 110 = 70Â°.' },
        { question: 'What is the perimeter of a square with side length 6 cm?', answer: '24', hint: 'Multiply side length by 4.', explanation: 'Perimeter = 4 * side = 4 * 6 = 24 cm.' },
        { question: 'Two angles that add up to 90 degrees are called what kind of angles?', answer: 'complementary', hint: 'Starts with C.', explanation: 'Complementary angles sum to 90Â°, while supplementary angles sum to 180Â°.' }
      ]
    },
    trigonometry: {
      plan: [
        { activity: 'Trigonometric Ratios (sin, cos, tan)', description: 'Define sine, cosine, and tangent in terms of opposite, adjacent, and hypotenuse (SOH CAH TOA).' },
        { activity: 'Standard Angles Table (0Â°, 30Â°, 45Â°, 60Â°, 90Â°)', description: 'Memorize and practice values for standard angles: sin(30Â°)=0.5, cos(60Â°)=0.5, tan(45Â°)=1.' },
        { activity: 'Fundamental Trigonometric Identities', description: 'Derive and apply identities such as sinÂ²Î¸ + cosÂ²Î¸ = 1 and 1 + tanÂ²Î¸ = secÂ²Î¸.' },
        { activity: 'Heights and Distances (Angles of Elevation/Depression)', description: 'Solve real-world height problems (towers, trees, kites) using tangent ratios.' },
        { activity: 'Comprehensive Practice & Mixed Problems', description: 'Synthesize standard values and identities through 10 mixed multi-step problems.' }
      ],
      quiz: [
        { question: 'What is the value of tan(45Â°)?', answer: '1', hint: 'Opposite equals adjacent at 45 degrees.', explanation: 'At 45Â°, opposite = adjacent, so tan(45Â°) = 1.' },
        { question: 'What is the value of sin(30Â°)? Write as decimal or fraction (0.5 or 1/2).', answer: '0.5', hint: 'Half of hypotenuse.', explanation: 'sin(30Â°) = 1/2 = 0.5.' },
        { question: 'Complete the identity: sinÂ²(Î¸) + cosÂ²(Î¸) = ?', answer: '1', hint: 'Fundamental Pythagorean trigonometric identity.', explanation: 'By definition on the unit circle, sinÂ²Î¸ + cosÂ²Î¸ = 1 for all angles.' },
        { question: 'What is the reciprocal of sin(Î¸)? (cosec, sec, or cot)', answer: 'cosec', hint: 'Starts with c.', explanation: 'cosec(Î¸) = 1 / sin(Î¸).' },
        { question: 'If tan(Î¸) = 1, what is angle Î¸ in degrees (0 to 90)?', answer: '45', hint: 'Angle where sine and cosine are equal.', explanation: 'tan(45Â°) = sin(45Â°)/cos(45Â°) = 1.' }
      ]
    }
  },
  science: {
    physics: {
      plan: [
        { activity: 'Concepts of Motion & Velocity', description: 'Distinguish between distance vs. displacement, and speed vs. velocity. Plot distance-time graphs.' },
        { activity: "Newton's Laws of Motion & Inertia", description: "Learn First Law (Inertia), Second Law (F = ma), and Third Law (Action-Reaction pairs)." },
        { activity: 'Gravitation & Free Fall', description: 'Understand Universal Law of Gravitation, acceleration due to gravity (g = 9.8 m/sÂ²), and weight vs. mass.' },
        { activity: 'Work, Power & Conservation of Energy', description: 'Calculate mechanical work (W = F * d), kinetic energy (Â½mvÂ²), and potential energy (mgh).' },
        { activity: 'Electricity & Ohmâ€™s Law', description: 'Master circuit diagrams, electric potential, current, and Ohmâ€™s law formula V = I * R.' }
      ],
      quiz: [
        { question: 'What is the SI unit of Force?', answer: 'Newton', hint: 'Named after Sir Isaac.', explanation: 'The SI unit of force is the Newton (N), defined as 1 kgÂ·m/sÂ².' },
        { question: 'If a force of 20 N acts on a mass of 4 kg, what is the acceleration in m/sÂ²?', answer: '5', hint: 'Use formula F = m * a.', explanation: 'a = F / m = 20 / 4 = 5 m/sÂ².' },
        { question: "According to Ohm's Law (V = I * R), if current I = 3 A and resistance R = 4 ohms, what is voltage in volts?", answer: '12', hint: 'Multiply current by resistance.', explanation: 'V = I * R = 3 * 4 = 12 Volts.' },
        { question: 'What is the value of standard acceleration due to gravity (g) on Earth in m/sÂ² (to 1 decimal)?', answer: '9.8', hint: 'Approximately 9.8 or 10.', explanation: 'Standard gravitational acceleration near Earth surface is 9.8 m/sÂ².' },
        { question: 'What type of energy does an object possess due to its motion? (Kinetic or Potential)', answer: 'Kinetic', hint: 'From Greek kinesis meaning motion.', explanation: 'Kinetic energy (KE = Â½mvÂ²) is the energy possessed by an object due to its motion.' }
      ]
    },
    chemistry: {
      plan: [
        { activity: 'Atomic Structure & Periodic Trends', description: 'Explore protons, neutrons, electrons, electron configuration, and valency in the modern periodic table.' },
        { activity: 'Chemical Bonding (Ionic & Covalent)', description: 'Understand electron transfer in ionic bonds (NaCl) and electron sharing in covalent molecules (H2O, CH4).' },
        { activity: 'Types of Chemical Reactions & Balancing', description: 'Balance chemical equations and categorize combination, decomposition, displacement, and redox reactions.' },
        { activity: 'Acids, Bases & pH Scale', description: 'Define Arrhenius acids (H+) and bases (OH-). Understand pH range from 0 to 14 and indicators like litmus.' },
        { activity: 'Carbon Compounds & Functional Groups', description: 'Explore versatile nature of carbon, catenation, hydrocarbons (alkanes, alkenes, alkynes), and revision.' }
      ],
      quiz: [
        { question: 'What is the chemical formula of water?', answer: 'H2O', hint: 'Two hydrogen atoms and one oxygen atom.', explanation: 'Water consists of 2 hydrogen atoms bonded to 1 oxygen atom: Hâ‚‚O.' },
        { question: 'What is the pH value of pure neutral water at 25Â°C?', answer: '7', hint: 'The exact center of the 0-14 pH scale.', explanation: 'A neutral solution has a pH of exactly 7.0.' },
        { question: 'What gas is evolved when dilute hydrochloric acid reacts with zinc metal?', answer: 'Hydrogen', hint: 'Lightest gas, burns with a pop sound.', explanation: 'Zn + 2HCl -> ZnClâ‚‚ + Hâ‚‚â†‘. Hydrogen gas is released.' },
        { question: 'What is the atomic number of Carbon?', answer: '6', hint: 'Has 6 protons.', explanation: 'Carbon has 6 protons, giving it atomic number 6.' },
        { question: 'Are substances with a pH less than 7 acidic or basic?', answer: 'acidic', hint: 'Sour taste, turns blue litmus red.', explanation: 'pH < 7 indicates acidity, while pH > 7 indicates basicity.' }
      ]
    },
    biology: {
      plan: [
        { activity: 'Cell Biology & Organelles', description: 'Compare plant and animal cells. Learn functions of the nucleus, mitochondria, chloroplasts, and cell membrane.' },
        { activity: 'Photosynthesis & Plant Nutrition', description: 'Examine light and dark reactions. Write the equation 6COâ‚‚ + 6Hâ‚‚O + light -> Câ‚†Hâ‚â‚‚Oâ‚† + 6Oâ‚‚.' },
        { activity: 'Human Digestion & Respiration', description: 'Trace food digestion from mouth to intestines, and cellular respiration in mitochondria (ATP production).' },
        { activity: 'Circulation & Transportation in Animals', description: 'Understand heart structure, double circulation, arteries, veins, capillaries, and blood components.' },
        { activity: 'Genetics, DNA & Heredity Basics', description: "Learn Mendel's laws of inheritance, dominant and recessive alleles, and DNA double helix structure." }
      ],
      quiz: [
        { question: 'Which organelle is known as the powerhouse of the cell?', answer: 'Mitochondria', hint: 'Produces ATP through cellular respiration.', explanation: 'Mitochondria generate cellular energy in the form of ATP, earning the title powerhouse.' },
        { question: 'What green pigment in plant leaves absorbs sunlight for photosynthesis?', answer: 'Chlorophyll', hint: 'Found in chloroplasts.', explanation: 'Chlorophyll is the green photoreceptor pigment that captures solar energy.' },
        { question: 'Which gas is released by green plants during the process of photosynthesis?', answer: 'Oxygen', hint: 'Essential gas for human breathing.', explanation: 'Plants split water molecules to release oxygen (Oâ‚‚) into the atmosphere.' },
        { question: 'What is the genetic hereditary material found inside the cell nucleus?', answer: 'DNA', hint: 'Three-letter abbreviation for deoxyribonucleic acid.', explanation: 'DNA carries the genetic instructions for development and functioning.' },
        { question: 'Which blood vessels carry oxygenated blood away from the heart to the body? (Arteries or Veins)', answer: 'Arteries', hint: 'Starts with A for Away.', explanation: 'Arteries carry blood away from the heart under high pressure.' }
      ]
    }
  },
  english: {
    grammar: {
      plan: [
        { activity: 'Parts of Speech Mastery', description: 'Identify and classify nouns, pronouns, verbs, adjectives, adverbs, prepositions, conjunctions, and interjections.' },
        { activity: 'Tenses & Verb Conjugation', description: 'Master simple, continuous, perfect, and perfect continuous forms for past, present, and future.' },
        { activity: 'Subject-Verb Agreement Rules', description: 'Practice singular and plural subject agreement, collective nouns, and sentences with neither/nor.' },
        { activity: 'Active and Passive Voice Conversion', description: 'Transform active sentences into passive constructions while maintaining correct verb tense and meaning.' },
        { activity: 'Direct and Indirect Speech', description: 'Convert reported speech, change pronouns and time expressions (e.g. today -> that day), and take practice test.' }
      ],
      quiz: [
        { question: 'What is the past tense of the irregular verb "go"?', answer: 'went', hint: 'Irregular form starting with w.', explanation: 'The past tense of "go" is "went" (past participle: "gone").' },
        { question: 'Fill in the blank with the correct article: "She ate ___ apple."', answer: 'an', hint: 'Used before vowel sounds.', explanation: '"Apple" begins with a vowel sound, requiring the article "an".' },
        { question: 'Identify the adjective in the sentence: "The clever fox escaped."', answer: 'clever', hint: 'The descriptive word describing the fox.', explanation: '"Clever" describes the noun "fox", making it an adjective.' },
        { question: 'What is the plural form of "child"?', answer: 'children', hint: 'Irregular plural ending in -en.', explanation: 'The irregular plural of child is children.' },
        { question: 'Is "quickly" a noun, verb, or adverb?', answer: 'adverb', hint: 'Describes how an action is performed, ends in -ly.', explanation: '"Quickly" describes how an action is done, making it an adverb of manner.' }
      ]
    }
  }
};

/**
 * Intelligent topic lookup
 */
const findCurriculumTopic = (subjectInput = '', topicInput = '') => {
  const s = String(subjectInput).toLowerCase().trim();
  const t = String(topicInput).toLowerCase().trim();

  // 1. Exact or partial topic match
  if (t.includes('algebra') || s.includes('algebra')) return CURRICULUM_DATA.mathematics.algebra;
  if (t.includes('geom') || s.includes('geom') || t.includes('triangle') || t.includes('circle') || t.includes('angle')) return CURRICULUM_DATA.mathematics.geometry;
  if (t.includes('trig') || s.includes('trig') || t.includes('sin') || t.includes('cos')) return CURRICULUM_DATA.mathematics.trigonometry;
  if (t.includes('physic') || t.includes('motion') || t.includes('gravity') || t.includes('force') || t.includes('ohm') || t.includes('electric')) return CURRICULUM_DATA.science.physics;
  if (t.includes('chem') || t.includes('acid') || t.includes('base') || t.includes('atom') || t.includes('reaction') || t.includes('periodic')) return CURRICULUM_DATA.science.chemistry;
  if (t.includes('bio') || t.includes('cell') || t.includes('plant') || t.includes('photo') || t.includes('heart') || t.includes('digest') || t.includes('gene')) return CURRICULUM_DATA.science.biology;
  if (t.includes('gramm') || s.includes('english') || t.includes('tense') || t.includes('voice') || t.includes('speech')) return CURRICULUM_DATA.english.grammar;

  // 2. Subject fallback
  if (s.includes('math')) return CURRICULUM_DATA.mathematics.algebra;
  if (s.includes('phys')) return CURRICULUM_DATA.science.physics;
  if (s.includes('chem')) return CURRICULUM_DATA.science.chemistry;
  if (s.includes('bio')) return CURRICULUM_DATA.science.biology;
  if (s.includes('eng')) return CURRICULUM_DATA.english.grammar;

  return null;
};

module.exports = { CURRICULUM_DATA, findCurriculumTopic };
