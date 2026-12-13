import type { DifficultyLevel, TutorMessage } from '../types';

interface DemoTopicEntry {
  keywords: string[];
  title: string;
  beginner: string;
  intermediate: string;
  advanced: string;
  steps: string;
  examples: string;
  summary: string;
  revision: string;
}

const KNOWLEDGE_BASE: DemoTopicEntry[] = [
  {
    keywords: ['ohm', 'voltage', 'current', 'resistance', 'circuit', 'electricity'],
    title: "Ohm's Law & DC Circuits",
    beginner:
      "Ohm's Law connects three simple ideas in an electric circuit: Voltage (V) is the push moving electric charges, Current (I) is how fast charges flow, and Resistance (R) is how strongly a component opposes that flow. The rule is V = I × R.",
    intermediate:
      "Ohm's Law states that for an ohmic conductor at constant temperature, the current I (in Amperes) is directly proportional to potential difference V (in Volts) and inversely proportional to resistance R (in Ohms): I = V / R. Power dissipated is P = V × I = I²R.",
    advanced:
      'In linear circuit theory, Ohm’s Law arises from the macroscopic form J = σE, where drift velocity is proportional to the applied electric field. Non-ohmic devices (diodes, thermistors) exhibit nonlinear V–I curves where dynamic resistance r_d = dV/dI varies with operating point.',
    steps:
      'Step 1: Identify known values (Voltage V in Volts, Resistance R in Ohms).\nStep 2: Rearrange V = I × R to solve for the unknown (e.g., I = V / R).\nStep 3: Convert units if needed (1 kΩ = 1,000 Ω; 1 A = 1,000 mA).\nStep 4: Compute power P = V × I to verify component rating.',
    examples:
      'Example 1: A 12 V battery connected across a 240 Ω resistor yields I = 12 / 240 = 0.05 A (50 mA), and power P = 12 × 0.05 = 0.6 W.\nExample 2: If an LED needs 20 mA from a 5 V source with a 2 V forward drop, the resistor drop is 3 V, so R = 3 / 0.02 = 150 Ω.',
    summary:
      '• Core relation: V = I × R\n• Power law: P = V × I = V² / R\n• Series resistance adds: R_eq = R₁ + R₂\n• Parallel resistance decreases: 1/R_eq = 1/R₁ + 1/R₂',
    revision:
      '1. What happens to current if voltage doubles and resistance stays constant?\n2. Calculate the current through a 500 Ω resistor at 10 V.\n3. Why does parallel wiring keep household outlets at the same voltage?\n(Answers: 1. Doubles; 2. 0.02 A or 20 mA; 3. Each branch receives the full supply voltage.)',
  },
  {
    keywords: ['ph', 'acid', 'base', 'neutral', 'titration', 'chemistry', 'alkali'],
    title: 'Acids, Bases & the pH Scale',
    beginner:
      'The pH scale runs from 0 to 14 and tells us how acidic or basic a water solution is. Acids (like lemon juice) have pH below 7, pure water is neutral at pH 7, and bases (like baking soda or soap) have pH above 7.',
    intermediate:
      'pH is defined logarithmically as pH = -log₁₀[H⁺], where [H⁺] is hydrogen ion molarity. Because it is base-10 logarithmic, every 1-unit drop in pH represents a 10× increase in H⁺ concentration. Neutralization occurs when H⁺ + OH⁻ → H₂O.',
    advanced:
      'For aqueous equilibria at 25 °C, K_w = [H⁺][OH⁻] = 1.0 × 10⁻¹⁴, giving pH + pOH = 14. Weak acids/bases obey the Henderson–Hasselbalch equation: pH = pK_a + log([A⁻]/[HA]), forming buffer regions near pH = pK_a.',
    steps:
      'Step 1: Calculate moles of H⁺ = M_acid × V_acid (in liters).\nStep 2: Calculate moles of OH⁻ = M_base × V_base (in liters).\nStep 3: Subtract the smaller from the larger to find excess moles.\nStep 4: Divide excess moles by total volume (V_acid + V_base) and apply pH = -log₁₀[H⁺] or 14 + log₁₀[OH⁻].',
    examples:
      'Example 1: Mixing 50 mL of 0.1 M HCl with 50 mL of 0.1 M NaOH leaves 0 excess moles → exact equivalence point at pH 7.00.\nExample 2: A solution with [H⁺] = 10⁻³ M has pH = -log₁₀(10⁻³) = 3.00 (acidic).',
    summary:
      '• pH < 7: Acidic (excess H⁺)\n• pH = 7: Neutral ([H⁺] = [OH⁻] = 10⁻⁷ M)\n• pH > 7: Basic / Alkaline (excess OH⁻)\n• Each pH step = 10× change in acidity',
    revision:
      '1. How many times more acidic is pH 3 than pH 5?\n2. What is the pH of 0.01 M HCl?\n3. What products form when HCl reacts with NaOH?\n(Answers: 1. 100×; 2. pH 2; 3. NaCl and H₂O.)',
  },
  {
    keywords: ['cell', 'mitochondria', 'nucleus', 'chloroplast', 'biology', 'microscope', 'osmosis'],
    title: 'Cell Structure & Microscopy',
    beginner:
      'Cells are the tiny building blocks of all living things. The nucleus acts like the control center holding DNA, mitochondria act like power stations turning food into usable energy, and the cell membrane acts as a selective gatekeeper.',
    intermediate:
      'Eukaryotic cells contain membrane-bound organelles: the nucleus houses chromatin, rough ER synthesizes proteins on ribosomes, the Golgi apparatus packages secretions, and mitochondria generate ATP via oxidative phosphorylation. Plant cells add a cellulose cell wall, central vacuole, and chloroplasts.',
    advanced:
      'Eukaryotic compartmentalization establishes distinct electrochemical and enzymatic microenvironments. Mitochondria carry circular DNA and a double membrane enabling a proton-motive force across the inner cristae for ATP synthase; total light-microscope magnification equals objective × ocular magnification, bounded by the Abbe diffraction limit (~200 nm).',
    steps:
      'Step 1: Start with the lowest objective (4× or 10×) to center the specimen.\nStep 2: Use the coarse focus knob only at low power.\nStep 3: Rotate to 40× or 100× and adjust strictly with the fine focus knob.\nStep 4: Compute total magnification = Eyepiece (10×) × Objective.',
    examples:
      'Example 1: Viewing onion epidermis under a 10× eyepiece and 40× objective yields 400× total magnification, clearly resolving cell walls and nuclei.\nExample 2: Muscle cells contain thousands of mitochondria per cell to sustain continuous ATP demand.',
    summary:
      '• Nucleus: genetic storage & transcription\n• Mitochondria: ATP synthesis\n• Ribosomes: mRNA translation into proteins\n• Plant-only structures: cell wall, chloroplasts, large central vacuole',
    revision:
      '1. Which organelle synthesizes ATP in both plant and animal cells?\n2. Why should you avoid the coarse focus knob at 40× magnification?\n3. What is the total magnification with a 10× ocular and 40× objective?\n(Answers: 1. Mitochondria; 2. Risk of cracking the glass slide; 3. 400×.)',
  },
  {
    keywords: ['quadratic', 'algebra', 'derivative', 'calculus', 'integral', 'equation', 'math', 'trigonometry'],
    title: 'Algebra & Calculus Foundations',
    beginner:
      'An equation is like a balanced scale: whatever operation you apply to one side, you apply to the other. For quadratic equations like ax² + bx + c = 0, the quadratic formula lets you find where the curve crosses the x-axis.',
    intermediate:
      'For ax² + bx + c = 0, the solutions are x = (-b ± √(b² - 4ac)) / (2a). The discriminant Δ = b² - 4ac tells you whether there are two real roots (Δ > 0), one repeated root (Δ = 0), or complex conjugate roots (Δ < 0). In calculus, the derivative f′(x) gives instantaneous rate of change.',
    advanced:
      'Analytically, roots correspond to zeros of a degree-2 polynomial over ℝ or ℂ, while derivatives represent the limit f′(x) = lim_{h→0} (f(x+h) - f(x))/h. The Fundamental Theorem of Calculus links differentiation and integration: ∫_a^b f′(x) dx = f(b) - f(a).',
    steps:
      'Step 1: Write the quadratic in standard form ax² + bx + c = 0.\nStep 2: Read off coefficients a, b, and c (keeping minus signs).\nStep 3: Compute the discriminant Δ = b² - 4ac.\nStep 4: Substitute into x = (-b ± √Δ) / (2a) and simplify.',
    examples:
      'Example 1: Solve x² - 5x + 6 = 0 → a=1, b=-5, c=6 → Δ = 25 - 24 = 1 → x = (5 ± 1)/2 → x = 3 or x = 2.\nExample 2: Derivative of f(x) = 3x² + 4x is f′(x) = 6x + 4.',
    summary:
      '• Quadratic formula: x = (-b ± √(b² - 4ac)) / (2a)\n• Power rule (derivative): d/dx (xⁿ) = n·xⁿ⁻¹\n• Power rule (integral): ∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C (n ≠ -1)',
    revision:
      '1. What does a discriminant of zero tell you about a quadratic?\n2. Find the derivative of f(x) = 5x³ - 2x.\n3. Solve x² - 9 = 0.\n(Answers: 1. One repeated real root; 2. 15x² - 2; 3. x = 3 and x = -3.)',
  },
  {
    keywords: ['python', 'loop', 'function', 'html', 'algorithm', 'array', 'code', 'programming'],
    title: 'Programming & Algorithms',
    beginner:
      'Programs break problems into small instructions: variables store values, if/else statements make choices, loops repeat actions, and functions group reusable steps under a clear name.',
    intermediate:
      'Clean code separates data structures from control flow. Loops (for/while) iterate over collections in O(n) time, while hash maps (Python dicts / JS objects) enable average O(1) key lookups. Always check edge cases like empty lists or zero divisors.',
    advanced:
      'Algorithmic efficiency is characterized by asymptotic time and space complexity (Big-O). Choosing between O(n log n) sorting, O(log n) binary search, or dynamic programming reduces exponential subproblem trees to polynomial runtime.',
    steps:
      'Step 1: Define inputs and expected outputs clearly.\nStep 2: Trace a small example by hand before writing code.\nStep 3: Write the loop or recursive base case first.\nStep 4: Test boundary inputs (empty, single item, negative numbers).',
    examples:
      'Example 1 (Python): def average(nums): return sum(nums) / len(nums) if nums else 0\nExample 2 (Binary Search): Halving a sorted array of 1,024 elements finds any target in at most 10 comparisons.',
    summary:
      '• Linear search: O(n)\n• Binary search (sorted): O(log n)\n• Hash table lookup: O(1) average\n• Always guard division and empty-collection cases',
    revision:
      '1. What is the time complexity of binary search on a sorted list?\n2. Why do functions use parameters and return values?\n3. What happens if a recursive function lacks a base case?\n(Answers: 1. O(log n); 2. Reusability and modularity; 3. Infinite recursion / stack overflow.)',
  },
];

export function generateDemoTutorReply(
  prompt: string,
  level: DifficultyLevel,
  mode: TutorMessage['mode'],
  subject: string
): string {
  const lower = prompt.toLowerCase();
  const matched = KNOWLEDGE_BASE.find((entry) =>
    entry.keywords.some((kw) => lower.includes(kw))
  );

  if (matched) {
    if (mode === 'steps') {
      return `[Offline Demo Mode · ${matched.title}]\n\n${matched.steps}\n\nConcept note (${level} level):\n${matched[level]}`;
    }
    if (mode === 'examples') {
      return `[Offline Demo Mode · ${matched.title}]\n\n${matched.examples}`;
    }
    if (mode === 'summarize') {
      return `[Offline Demo Mode · ${matched.title} Summary]\n\n${matched.summary}`;
    }
    if (mode === 'revision') {
      return `[Offline Demo Mode · ${matched.title} Revision Questions]\n\n${matched.revision}`;
    }
    return `[Offline Demo Mode · ${matched.title} (${level} level)]\n\n${matched[level]}\n\nKey Takeaways:\n${matched.summary}`;
  }

  // Generic structured fallback for any custom question when AI key is not connected
  const levelHeading =
    level === 'beginner'
      ? 'Simple Intuitive Breakdown'
      : level === 'intermediate'
        ? 'Core Principles & Method'
        : 'Rigorous Analytical Framework';

  if (mode === 'steps') {
    return `[Offline Demo Mode · ${subject}]\n\nStep-by-step approach for "${prompt}":\n1. Identify the core definitions and given quantities in ${subject}.\n2. Write down the governing principle or formula connecting those quantities.\n3. Substitute known values with matching units.\n4. Check whether the magnitude and sign of your final result make physical or logical sense.\n\nNote: Live Gemini AI is not connected right now, so this is a structured local study guide. Connect a free-tier Gemini key in Settings > Secrets for custom generated answers.`;
  }

  if (mode === 'revision') {
    return `[Offline Demo Mode · ${subject} Revision Prompts]\n\nFor "${prompt}", test yourself with these 3 checkpoints:\n1. Define the main concept in one plain sentence without looking at notes.\n2. Identify one real-world application or lab experiment where it appears.\n3. Solve a numeric or concrete example and explain why each step works.\n\n(Offline Demo Mode active — try asking about Ohm's law, pH scale, cell organelles, quadratic equations, or Python loops for rich built-in worked lessons.)`;
  }

  return `[Offline Demo Mode · ${subject} · ${levelHeading}]\n\nYou asked: "${prompt}"\n\nHere is how to master this topic in ${subject}:\n• Start by isolating the core principle and any assumptions.\n• Connect the concept to a visual simulation in the Virtual Lab or a worked note in Smart Notes.\n• Verify understanding by taking a timed 5-question quiz in the Quiz section.\n\nTip: Built-in offline tutor lessons are immediately available for Ohm's Law, Acid-Base pH, Cell Biology, Algebra/Calculus, and Programming. Connect a free-tier Gemini API key on the server for live custom Q&A.`;
}
