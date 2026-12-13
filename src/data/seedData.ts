import type { EdunovaState, QuizQuestion, StudyNote, StudyTask, SubjectItem } from '../types';

export const MOTIVATIONAL_QUOTES: Array<{ quote: string; author: string }> = [
  {
    quote: 'An investment in knowledge pays the best interest.',
    author: 'Benjamin Franklin',
  },
  {
    quote: 'The important thing is not to stop questioning. Curiosity has its own reason for existing.',
    author: 'Albert Einstein',
  },
  {
    quote: 'Tell me and I forget, teach me and I may remember, involve me and I learn.',
    author: 'Xunzi',
  },
  {
    quote: 'Success is the sum of small efforts, repeated day in and day out.',
    author: 'Robert Collier',
  },
  {
    quote: 'Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.',
    author: 'Dr. A.P.J. Abdul Kalam',
  },
];

export function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getRelativeIso(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export const INITIAL_SUBJECTS: SubjectItem[] = [
  {
    id: 'math',
    name: 'Mathematics',
    code: 'TSBIE 1A/1B · 2A/2B',
    description: 'Telangana Inter 1st & 2nd Year: Matrices, Trigonometry, Calculus, Quadratic Expressions & Integration.',
    accentHex: '#2563eb',
    revisionChecklist: [
      'Master Inter 1A Matrices, Determinants & Trigonometric Equations',
      'Revise Inter 1B Differentiation limits and maxima/minima applications',
      'Practice Inter 2A Quadratic Expressions, Permutations & Probability',
    ],
    chapters: [
      {
        id: 'math-ch1',
        title: 'Inter 1st Year (1A & 1B): Functions, Limits & Derivatives',
        topics: [
          {
            id: 'math-t1',
            title: 'Matrices & Linear Systems (Maths 1A)',
            yearLevel: 'Inter 1st Year',
            durationMinutes: 25,
            objectives: [
              'Compute 3×3 determinants and matrix inverses using cofactors',
              'Solve simultaneous linear equations using Cramer’s Rule and Matrix Inversion',
            ],
            summary:
              'Matrices organize coefficients of linear systems compactly. For a non-singular square matrix A (det(A) ≠ 0), the unique solution to AX = B is X = A⁻¹B.',
            keyFormulas: ['A⁻¹ = adj(A) / det(A)', 'x = Δ₁/Δ, y = Δ₂/Δ, z = Δ₃/Δ'],
            practicePrompt: 'When does a 3×3 system AX = B fail to have a unique inverse solution?',
            practiceAnswer: 'When det(A) = 0 (singular matrix), A⁻¹ does not exist.',
            completed: true,
          },
          {
            id: 'math-t2',
            title: 'Limits & First-Principle Derivatives (Maths 1B)',
            yearLevel: 'Inter 1st Year',
            durationMinutes: 30,
            objectives: [
              'Evaluate standard trigonometric and algebraic limits',
              'Apply the power rule and product rule to differentiate polynomials',
            ],
            summary:
              'Derivatives measure instantaneous rate of change and tangent slope. Mastering first-principle limits builds intuition for velocity, acceleration, and curve sketching.',
            keyFormulas: ['lim_{x→0} (sin x)/x = 1', 'd/dx(axⁿ) = a·n·xⁿ⁻¹'],
            practicePrompt: 'Find the derivative of f(x) = 4x³ - 7x + 9 and evaluate f′(2).',
            practiceAnswer: 'f′(x) = 12x² - 7, so f′(2) = 12(4) - 7 = 41.',
            completed: false,
          },
        ],
      },
      {
        id: 'math-ch2',
        title: 'Inter 2nd Year (2A & 2B): Quadratics & Integration',
        topics: [
          {
            id: 'math-t3',
            title: 'Quadratic Expressions & Discriminant (Maths 2A)',
            yearLevel: 'Inter 2nd Year',
            durationMinutes: 25,
            objectives: [
              'Determine sign and extreme values of ax² + bx + c',
              'Use Δ = b² - 4ac to classify real, repeated, and complex roots',
            ],
            summary:
              'For real coefficients, quadratic roots satisfy α + β = -b/a and αβ = c/a. The sign of the expression stays identical to a everywhere when Δ < 0.',
            keyFormulas: ['x = (-b ± √(b² - 4ac)) / (2a)', 'Δ = b² - 4ac', 'Extreme value = (4ac - b²)/(4a)'],
            practicePrompt: 'Determine the nature of the roots for 2x² - 4x + 2 = 0.',
            practiceAnswer: 'Δ = (-4)² - 4(2)(2) = 0, giving one repeated real root x = 1.',
            completed: true,
          },
        ],
      },
    ],
  },
  {
    id: 'physics',
    name: 'Physics',
    code: 'TSBIE PHY I & II',
    description: 'Telangana Inter 1st & 2nd Year: Oscillations, Mechanics, Ray Optics, and Current Electricity.',
    accentHex: '#4f46e5',
    revisionChecklist: [
      'Practice Inter 1st Year Simple Harmonic Motion & Work-Energy numericals',
      'Review Inter 2nd Year Ray Optics Snell’s Law and Total Internal Reflection',
      'Master Inter 2nd Year Ohm’s Law, Kirchhoff’s Rules, and Resistor Networks',
    ],
    chapters: [
      {
        id: 'phy-ch1',
        title: 'Inter 1st Year: Oscillations & Mechanics',
        topics: [
          {
            id: 'phy-t2',
            title: 'Simple Harmonic Motion & Simple Pendulum',
            yearLevel: 'Inter 1st Year',
            durationMinutes: 25,
            objectives: [
              'Predict how pendulum length L and gravity g determine time period T',
              'Apply mechanical energy conservation across equilibrium and amplitude extremes',
            ],
            summary:
              'For small angular displacements (< 15°), restoring torque is proportional to angle, yielding simple harmonic motion with period T = 2π√(L/g). Mass cancels out.',
            keyFormulas: ['T = 2π √(L / g)', 'f = 1 / T', 'v_max = √(2gL(1 - cos θ))'],
            practicePrompt: 'How does the time period change if pendulum length increases by 4×?',
            practiceAnswer: 'Because T ∝ √L, quadrupling L doubles the period T.',
            completed: false,
          },
        ],
      },
      {
        id: 'phy-ch2',
        title: 'Inter 2nd Year: Current Electricity & Ray Optics',
        topics: [
          {
            id: 'phy-t1',
            title: 'Ohm’s Law, Drift Velocity & DC Circuits',
            yearLevel: 'Inter 2nd Year',
            durationMinutes: 20,
            objectives: [
              'Relate potential difference, current, and resistance in ohmic conductors',
              'Compute electrical power dissipation and series/parallel equivalents',
            ],
            summary:
              'Potential difference V drives current I inversely proportional to resistance R. Doubling voltage doubles current for fixed R; power dissipated equals V·I = I²R.',
            keyFormulas: ['V = I × R', 'P = V × I = I²R', 'R_series = R₁ + R₂'],
            practicePrompt: 'A 9 V supply drives a 450 Ω resistor. Calculate current in mA.',
            practiceAnswer: 'I = 9 / 450 = 0.02 A = 20 mA.',
            completed: true,
          },
          {
            id: 'phy-t3',
            title: 'Refraction of Light & Snell’s Law',
            yearLevel: 'Inter 2nd Year',
            durationMinutes: 25,
            objectives: [
              'Calculate refracted angle across media using n₁ sin θ₁ = n₂ sin θ₂',
              'Identify critical angle and total internal reflection conditions',
            ],
            summary:
              'Light bends toward the normal when entering an optically denser medium and away when entering a rarer medium. Beyond the critical angle, 100% reflection occurs.',
            keyFormulas: ['n₁ sin θ₁ = n₂ sin θ₂', 'sin θ_c = n₂ / n₁ (n₁ > n₂)'],
            practicePrompt: 'What is the critical angle for glass (n = 1.5) into air (n = 1.0)?',
            practiceAnswer: 'sin θ_c = 1.0 / 1.5 = 0.667, so θ_c ≈ 41.8°.',
            completed: false,
          },
        ],
      },
    ],
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    code: 'TSBIE CHM I & II',
    description: 'Telangana Inter 1st & 2nd Year: Chemical Equilibrium, Acids & Bases, and Electrochemistry.',
    accentHex: '#0284c7',
    revisionChecklist: [
      'Master Inter 1st Year Ionic Equilibrium, pH scale, and Le Chatelier’s principle',
      'Review stoichiometry molarity calculations M = n / V(L)',
      'Practice Inter 2nd Year Solutions, Electrochemistry, and Reaction Kinetics',
    ],
    chapters: [
      {
        id: 'chm-ch1',
        title: 'Inter 1st Year: Ionic Equilibrium, Acids & Bases',
        topics: [
          {
            id: 'chm-t1',
            title: 'pH Scale, Strong Acids/Bases & Titration',
            yearLevel: 'Inter 1st Year',
            durationMinutes: 25,
            objectives: [
              'Interpret hydrogen ion molarity using the logarithmic pH scale',
              'Determine equivalence point volumes during strong acid–base mixing',
            ],
            summary:
              'Strong acids supply H⁺ ions and strong bases supply OH⁻ ions. At equal molar equivalents, the mixture neutralizes to water and salt at pH 7.00.',
            keyFormulas: ['pH = -log₁₀[H⁺]', 'pH + pOH = 14 (25 °C)', 'n = M × V(L)'],
            practicePrompt: 'What is the pH of a 0.001 M HCl aqueous solution?',
            practiceAnswer: '[H⁺] = 10⁻³ M, so pH = -log₁₀(10⁻³) = 3.00.',
            completed: true,
          },
        ],
      },
      {
        id: 'chm-ch2',
        title: 'Inter 2nd Year: Solutions & Chemical Kinetics',
        topics: [
          {
            id: 'chm-t2',
            title: 'Molarity, Dilution & Neutralization Reactions',
            yearLevel: 'Inter 2nd Year',
            durationMinutes: 25,
            objectives: [
              'Calculate resulting concentration after mixing solutions of known molarity',
              'Observe neutralization, precipitation, and gas-evolution reactions',
            ],
            summary:
              'Molarity expresses moles of solute per liter of solution. In volumetric analysis, M₁V₁ = M₂V₂ governs dilution and 1:1 acid-base equivalence.',
            keyFormulas: ['M = moles / V(L)', 'M₁V₁ = M₂V₂'],
            practicePrompt: 'How much 0.1 M NaOH neutralizes 25 mL of 0.2 M HCl?',
            practiceAnswer: 'M₁V₁ = M₂V₂ → 0.2 × 25 = 0.1 × V₂ → V₂ = 50 mL.',
            completed: false,
          },
        ],
      },
    ],
  },
  {
    id: 'biology',
    name: 'Biology (Botany & Zoology)',
    code: 'TSBIE BIO I & II',
    description: 'Telangana Inter BiPC 1st & 2nd Year: Cell Biology, Plant Anatomy, Microscopy & Human Physiology.',
    accentHex: '#059669',
    revisionChecklist: [
      'Compare eukaryotic plant and animal cell organelles for Inter 1st Year Botany',
      'Calculate microscope total magnification = Ocular × Objective',
      'Revise Inter 2nd Year Human Circulation, Respiration, and Nervous Control',
    ],
    chapters: [
      {
        id: 'bio-ch1',
        title: 'Inter 1st & 2nd Year: Cell Biology & Human Physiology',
        topics: [
          {
            id: 'bio-t1',
            title: 'Eukaryotic Cell Organelles & Light Microscopy',
            yearLevel: 'Inter 1st Year',
            durationMinutes: 20,
            objectives: [
              'Identify roles of nucleus, mitochondria, ER, Golgi, and chloroplasts',
              'Use coarse and fine focus knobs accurately across 40×–1000× magnifications',
            ],
            summary:
              'Eukaryotic cells compartmentalize metabolism inside specialized organelles. Light microscopy resolves cellular structures down to ~0.2 µm.',
            keyFormulas: ['Total Magnification = M_ocular × M_objective'],
            practicePrompt: 'Name two structures found in plant leaf cells that animal cells lack.',
            practiceAnswer: 'Chloroplasts and a cellulose cell wall (plus a large central vacuole).',
            completed: false,
          },
          {
            id: 'bio-t2',
            title: 'Human Circulatory & Respiratory Systems',
            yearLevel: 'Inter 2nd Year',
            durationMinutes: 25,
            objectives: [
              'Trace oxygenated vs. deoxygenated blood flow through four heart chambers',
              'Explain alveolar gas exchange and hemoglobin oxygen transport',
            ],
            summary:
              'Double circulation keeps pulmonary gas exchange separate from systemic oxygen delivery, ensuring high-pressure arterial supply to body tissues.',
            keyFormulas: ['Cardiac Output = Stroke Volume × Heart Rate'],
            practicePrompt: 'Which chamber of the human heart pumps oxygenated blood into the aorta?',
            practiceAnswer: 'The left ventricle.',
            completed: false,
          },
        ],
      },
    ],
  },
  {
    id: 'cs',
    name: 'Computer Science',
    code: 'CSC 105',
    description: 'Web foundations (HTML/CSS), Python programming, problem solving, and algorithm efficiency.',
    accentHex: '#7c3aed',
    revisionChecklist: [
      'Use semantic HTML elements (<button>, <main>, <nav>) for accessible web apps',
      'Trace Python loops, conditionals, and list comprehensions accurately',
      'Compare O(n) linear search against O(log n) binary search',
    ],
    chapters: [
      {
        id: 'cs-ch1',
        title: 'Foundations: Web Development & Python Logic',
        topics: [
          {
            id: 'cs-t1',
            title: 'Algorithms, Python Loops & Web Pages',
            yearLevel: 'Inter 1st Year',
            durationMinutes: 30,
            objectives: [
              'Write structured HTML layouts and trace Python iterative logic',
              'Reason about time complexity for search and sorting problems',
            ],
            summary:
              'Breaking problems into clean functions and selecting appropriate data structures turns slow O(n²) brute-force code into fast O(n) or O(log n) algorithms.',
            keyFormulas: ['Binary Search steps ≤ ⌈log₂(n)⌉'],
            practicePrompt: 'How many comparisons does binary search take at most on 1,024 sorted items?',
            practiceAnswer: '2¹⁰ = 1,024, so at most 10 comparisons.',
            completed: true,
          },
        ],
      },
    ],
  },
  {
    id: 'english',
    name: 'English',
    code: 'TSBIE ENG I & II',
    description: 'Telangana Inter 1st & 2nd Year: Grammar, Comprehension, Precis Writing & Analytical Essays.',
    accentHex: '#d97706',
    revisionChecklist: [
      'Practice active/passive voice transformations and reported speech',
      'Structure paragraphs with clear Claim + Evidence + Reasoning',
      'Summarize unseen passages concisely in precis writing',
    ],
    chapters: [
      {
        id: 'eng-ch1',
        title: 'Inter 1st & 2nd Year: Grammar & Academic Composition',
        topics: [
          {
            id: 'eng-t1',
            title: 'Active Voice, Thesis Statements & Rhetoric',
            yearLevel: 'Inter 2nd Year',
            durationMinutes: 20,
            objectives: [
              'Distinguish an arguable thesis statement from a factual summary',
              'Apply active voice and ethos/pathos/logos reasoning in compositions',
            ],
            summary:
              'Strong writing leads with a clear, specific claim backed by well-integrated evidence and concise, active phrasing.',
            keyFormulas: ['Claim + Evidence + Reasoning (CER)'],
            practicePrompt: 'Convert "The virtual lab was completed by Aarav" into active voice.',
            practiceAnswer: '"Aarav completed the virtual lab."',
            completed: false,
          },
        ],
      },
    ],
  },
];

export const INITIAL_NOTES: StudyNote[] = [
  {
    id: 'note-1',
    title: "Inter 2nd Year Physics: Ohm's Law & Circuits",
    subject: 'Physics',
    content:
      "TSBIE Physics II — Current Electricity Notes\n\n1. Ohm's Law: V = I × R\n- Potential difference (V) is in Volts.\n- Current (I) is in Amperes (1 A = 1,000 mA).\n- Resistance (R) is in Ohms (Ω).\n\n2. Series Combination:\n- Same current flows through all resistors.\n- R_eq = R₁ + R₂ + ...\n\n3. Parallel Combination:\n- Same potential difference across each branch.\n- 1/R_eq = 1/R₁ + 1/R₂",
    bookmarked: true,
    createdAt: getRelativeIso(-3) + 'T09:30:00Z',
    updatedAt: getRelativeIso(-1) + 'T16:20:00Z',
    lastOpenedAt: getRelativeIso(0) + 'T08:15:00Z',
  },
  {
    id: 'note-2',
    title: 'Inter 1st Year Chemistry: Acid–Base pH & Titration',
    subject: 'Chemistry',
    content:
      "TSBIE Chemistry I — Ionic Equilibrium\n\nNeutralization: HCl + NaOH → NaCl + H₂O\n\n- Equivalence point for strong acid + strong base is pH 7.00 at 25 °C.\n- Excess H⁺ gives acidic solution (pH < 7).\n- Excess OH⁻ gives alkaline solution (pH > 7).\n\nPractice titrating 0.1 M HCl and 0.1 M NaOH in the Chemistry Virtual Lab.",
    bookmarked: true,
    createdAt: getRelativeIso(-4) + 'T14:00:00Z',
    updatedAt: getRelativeIso(-2) + 'T11:10:00Z',
    lastOpenedAt: getRelativeIso(-1) + 'T19:00:00Z',
  },
  {
    id: 'note-3',
    title: 'Maths 1B & 2A: Derivatives & Quadratic Formula',
    subject: 'Mathematics',
    content:
      "Discriminant Check (Δ = b² - 4ac):\n- Δ > 0: Two distinct real roots\n- Δ = 0: One repeated real root\n- Δ < 0: Complex conjugate roots\n\nPower Rule for Derivatives (Maths 1B):\nIf f(x) = a·xⁿ, then f'(x) = a·n·xⁿ⁻¹.",
    bookmarked: false,
    createdAt: getRelativeIso(-5) + 'T10:00:00Z',
    updatedAt: getRelativeIso(-3) + 'T15:45:00Z',
    lastOpenedAt: getRelativeIso(-2) + 'T17:30:00Z',
  },
];

export const INITIAL_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    title: "Run Physics II Ohm's Law & Ray Optics virtual experiments",
    subject: 'Physics',
    dueDate: getTodayIso(),
    dueTime: '17:30',
    estimatedMinutes: 30,
    priority: 'high',
    completed: false,
    reminderEnabled: true,
  },
  {
    id: 'task-2',
    title: 'Complete Inter Chemistry pH & Acid-Base Quiz',
    subject: 'Chemistry',
    dueDate: getTodayIso(),
    dueTime: '19:00',
    estimatedMinutes: 20,
    priority: 'normal',
    completed: false,
    reminderEnabled: true,
  },
  {
    id: 'task-3',
    title: 'Explore Eukaryotic Cell Organelles in Biology Lab',
    subject: 'Biology (Botany & Zoology)',
    dueDate: getRelativeIso(1),
    dueTime: '16:00',
    estimatedMinutes: 25,
    priority: 'normal',
    completed: false,
    reminderEnabled: false,
  },
  {
    id: 'task-4',
    title: 'Solve Maths 1B First-Principle Derivatives sheet',
    subject: 'Mathematics',
    dueDate: getRelativeIso(-1),
    dueTime: '18:00',
    estimatedMinutes: 35,
    priority: 'normal',
    completed: true,
    reminderEnabled: false,
  },
];

export const QUIZ_BANK: QuizQuestion[] = [
  {
    id: 'pq-1',
    subject: 'Physics',
    yearLevel: 'Inter 2nd Year',
    difficulty: 'beginner',
    question: 'According to Ohm’s Law, if voltage is 12 V and resistance is 6 Ω, what is the current?',
    options: ['0.5 A', '2 A', '6 A', '72 A'],
    correctIndex: 1,
    explanation: 'I = V / R = 12 V / 6 Ω = 2 A.',
  },
  {
    id: 'pq-2',
    subject: 'Physics',
    yearLevel: 'Inter 2nd Year',
    difficulty: 'beginner',
    question: 'Which SI unit measures electrical resistance?',
    options: ['Watt', 'Volt', 'Ohm', 'Coulomb'],
    correctIndex: 2,
    explanation: 'Electrical resistance is measured in Ohms (Ω).',
  },
  {
    id: 'pq-3',
    subject: 'Physics',
    yearLevel: 'Inter 1st Year',
    difficulty: 'intermediate',
    question: 'Which change doubles the time period T of an ideal simple pendulum?',
    options: [
      'Doubling the bob mass',
      'Doubling the string length',
      'Quadrupling the string length',
      'Halving the release angle',
    ],
    correctIndex: 2,
    explanation: 'Because T = 2π√(L/g), length L must increase by 4× to double the period T.',
  },
  {
    id: 'pq-4',
    subject: 'Physics',
    yearLevel: 'Inter 2nd Year',
    difficulty: 'intermediate',
    question: 'When light travels from air (n = 1.0) into glass (n = 1.5) at 30° to the normal, the refracted ray:',
    options: [
      'Bends toward the normal (< 30°)',
      'Bends away from the normal (> 30°)',
      'Continues at exactly 30°',
      'Undergoes total internal reflection',
    ],
    correctIndex: 0,
    explanation: 'Entering an optically denser medium slows light and bends it toward the normal (~19.5°).',
  },
  {
    id: 'pq-5',
    subject: 'Physics',
    yearLevel: 'Inter 2nd Year',
    difficulty: 'advanced',
    question: 'A 100 Ω resistor carries 50 mA of DC current. How much power does it dissipate?',
    options: ['0.25 W', '0.50 W', '2.50 W', '5.00 W'],
    correctIndex: 0,
    explanation: 'P = I²R = (0.05 A)² × 100 Ω = 0.25 W.',
  },
  {
    id: 'cq-1',
    subject: 'Chemistry',
    yearLevel: 'Inter 1st Year',
    difficulty: 'beginner',
    question: 'What is the pH of pure neutral water at 25 °C?',
    options: ['0', '5', '7', '14'],
    correctIndex: 2,
    explanation: 'Pure water at 25 °C has [H⁺] = [OH⁻] = 10⁻⁷ M, giving pH = 7.',
  },
  {
    id: 'cq-2',
    subject: 'Chemistry',
    yearLevel: 'Inter 1st Year',
    difficulty: 'beginner',
    question: 'A solution with pH 2.5 is classified as:',
    options: ['Strongly acidic', 'Neutral', 'Weakly basic', 'Strongly basic'],
    correctIndex: 0,
    explanation: 'Values well below 7 indicate high H⁺ concentration and strong acidity.',
  },
  {
    id: 'cq-3',
    subject: 'Chemistry',
    yearLevel: 'Inter 1st Year',
    difficulty: 'intermediate',
    question: 'How many times greater is [H⁺] in a pH 3 solution compared to a pH 5 solution?',
    options: ['2×', '10×', '20×', '100×'],
    correctIndex: 3,
    explanation: 'Each 1-unit drop on the pH scale increases [H⁺] tenfold, so a 2-unit drop means 10² = 100×.',
  },
  {
    id: 'cq-4',
    subject: 'Chemistry',
    yearLevel: 'Inter 2nd Year',
    difficulty: 'advanced',
    question: 'Mixing 40 mL of 0.10 M HCl with 60 mL of 0.10 M NaOH results in a mixture that is:',
    options: ['Acidic (pH < 7)', 'Neutral (pH = 7)', 'Basic (pH > 7)', 'A buffer at pH 4.7'],
    correctIndex: 2,
    explanation: 'Moles of OH⁻ (0.006 mol) exceed moles of H⁺ (0.004 mol), leaving excess base (pH > 12).',
  },
  {
    id: 'mq-1',
    subject: 'Mathematics',
    yearLevel: 'Inter 2nd Year',
    difficulty: 'beginner',
    question: 'What are the solutions to x² - 9 = 0?',
    options: ['x = 3 only', 'x = -3 and x = 3', 'x = 9 and x = -9', 'No real roots'],
    correctIndex: 1,
    explanation: '(x - 3)(x + 3) = 0 gives x = 3 and x = -3.',
  },
  {
    id: 'mq-2',
    subject: 'Mathematics',
    yearLevel: 'Inter 2nd Year',
    difficulty: 'intermediate',
    question: 'If the discriminant b² - 4ac of a quadratic equation equals 0, how many distinct real roots exist?',
    options: ['Zero', 'One repeated root', 'Two distinct roots', 'Infinitely many'],
    correctIndex: 1,
    explanation: 'When Δ = 0, -b ± √0 collapses to a single repeated real root x = -b/(2a).',
  },
  {
    id: 'mq-3',
    subject: 'Mathematics',
    yearLevel: 'Inter 1st Year',
    difficulty: 'advanced',
    question: 'What is the derivative f′(x) of f(x) = 3x⁴ - 2x + 7?',
    options: ['12x³ - 2', '12x⁴ - 2', '3x³ - 2', '12x³ + 7'],
    correctIndex: 0,
    explanation: 'Applying the power rule: d/dx(3x⁴) = 12x³, d/dx(-2x) = -2, and d/dx(7) = 0.',
  },
  {
    id: 'bq-1',
    subject: 'Biology (Botany & Zoology)',
    yearLevel: 'Inter 1st Year',
    difficulty: 'beginner',
    question: 'Which organelle synthesizes ATP energy in eukaryotic cells?',
    options: ['Golgi apparatus', 'Mitochondrion', 'Lysosome', 'Centriole'],
    correctIndex: 1,
    explanation: 'Mitochondria carry out cellular respiration to produce ATP.',
  },
  {
    id: 'bq-2',
    subject: 'Biology (Botany & Zoology)',
    yearLevel: 'Inter 1st Year',
    difficulty: 'intermediate',
    question: 'With a 10× eyepiece and a 40× objective lens, what is the total magnification?',
    options: ['40×', '50×', '400×', '4000×'],
    correctIndex: 2,
    explanation: 'Total magnification = Ocular × Objective = 10 × 40 = 400×.',
  },
  {
    id: 'bq-3',
    subject: 'Biology (Botany & Zoology)',
    yearLevel: 'Inter 2nd Year',
    difficulty: 'advanced',
    question: 'Which chamber of the human heart pumps oxygenated blood into the systemic aorta?',
    options: ['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'],
    correctIndex: 3,
    explanation: 'The thick-walled left ventricle drives oxygenated blood into the aorta.',
  },
  {
    id: 'csq-1',
    subject: 'Computer Science',
    yearLevel: 'Inter 1st Year',
    difficulty: 'beginner',
    question: 'In HTML, which element is most semantically appropriate for a clickable action button?',
    options: ['<div>', '<span>', '<button>', '<label>'],
    correctIndex: 2,
    explanation: 'Native <button> elements provide built-in keyboard focus, Enter/Space activation, and accessibility.',
  },
  {
    id: 'csq-2',
    subject: 'Computer Science',
    yearLevel: 'Inter 2nd Year',
    difficulty: 'intermediate',
    question: 'What is the worst-case time complexity of binary search on a sorted list of n items?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctIndex: 1,
    explanation: 'Binary search halves the remaining search interval on every comparison, yielding O(log n).',
  },
  {
    id: 'eq-1',
    subject: 'English',
    yearLevel: 'Inter 1st Year',
    difficulty: 'beginner',
    question: 'Which sentence uses active voice clearly?',
    options: [
      'The experiment was completed by Karthik.',
      'Karthik completed the experiment.',
      'The completion of the experiment was done.',
      'It was observed that the experiment finished.',
    ],
    correctIndex: 1,
    explanation: 'In "Karthik completed the experiment," the subject directly performs the action.',
  },
  {
    id: 'eq-2',
    subject: 'English',
    yearLevel: 'Inter 2nd Year',
    difficulty: 'intermediate',
    question: 'In analytical writing, appealing to credible evidence, data, and logic is called:',
    options: ['Pathos', 'Logos', 'Ethos', 'Hyperbole'],
    correctIndex: 1,
    explanation: 'Logos relies on structured logic, data, and factual evidence.',
  },
];

export function createInitialState(): EdunovaState {
  return {
    profile: {
      name: 'Karthik Reddy',
      educationLevel: 'Telangana Inter 1st & 2nd Year (TSBIE)',
      institution: 'Telangana Junior College · Hyderabad',
      stream: 'MPC (Mathematics, Physics, Chemistry)',
      subjectsOfInterest: ['Mathematics', 'Physics', 'Chemistry', 'Computer Science'],
      learningGoals: 'Master TSBIE Inter 1st & 2nd Year concepts, complete all virtual labs, and score 95%+ in IPE & EAPCET prep.',
      avatarColor: '#2563eb',
      dailyStudyTargetMinutes: 60,
    },
    subjects: INITIAL_SUBJECTS,
    notes: INITIAL_NOTES,
    quizHistory: [
      {
        id: 'attempt-seed-1',
        subject: 'Physics',
        difficulty: 'beginner',
        score: 2,
        total: 2,
        percentage: 100,
        durationSeconds: 48,
        completedAt: getRelativeIso(-2) + 'T18:10:00Z',
      },
      {
        id: 'attempt-seed-2',
        subject: 'Chemistry',
        difficulty: 'intermediate',
        score: 3,
        total: 4,
        percentage: 75,
        durationSeconds: 95,
        completedAt: getRelativeIso(-1) + 'T17:20:00Z',
      },
    ],
    tasks: INITIAL_TASKS,
    activityLog: [
      { date: getRelativeIso(-6), minutesStudied: 35, lessonsCompleted: 1, labsRun: 0, quizzesTaken: 0 },
      { date: getRelativeIso(-5), minutesStudied: 50, lessonsCompleted: 1, labsRun: 1, quizzesTaken: 0 },
      { date: getRelativeIso(-4), minutesStudied: 40, lessonsCompleted: 0, labsRun: 1, quizzesTaken: 0 },
      { date: getRelativeIso(-3), minutesStudied: 65, lessonsCompleted: 1, labsRun: 1, quizzesTaken: 0 },
      { date: getRelativeIso(-2), minutesStudied: 55, lessonsCompleted: 1, labsRun: 0, quizzesTaken: 1 },
      { date: getRelativeIso(-1), minutesStudied: 70, lessonsCompleted: 0, labsRun: 1, quizzesTaken: 1 },
      { date: getRelativeIso(0), minutesStudied: 25, lessonsCompleted: 0, labsRun: 1, quizzesTaken: 0 },
    ],
    labsCompletedIds: ['physics-ohms-law', 'chemistry-ph-scale'],
    tutorHistory: [
      {
        id: 'tutor-welcome',
        role: 'assistant',
        content:
          "Welcome to Nova AI Tutor! I'm ready to help Telangana Inter 1st & 2nd Year students master Mathematics, Physics, Chemistry, Botany/Zoology, Computer Science, and English. Pick a subject below or ask any question.",
        level: 'intermediate',
        mode: 'chat',
        source: 'demo',
        timestamp: new Date().toISOString(),
      },
    ],
  };
}
