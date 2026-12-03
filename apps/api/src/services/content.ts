// Original subject-specific sample lessons. Reusable structure, distinct concepts and exercises.
const subjects: Record<
  string,
  {
    terms: string[];
    principles: string[];
    exercise: string;
    caseStudy: string;
    questions: [string, string, string, string][];
  }
> = {
  Design: {
    terms: [
      "Understand the user journey",
      "Research & discovery",
      "Create a visual hierarchy",
      "Build reusable components",
      "Review accessibility & consistency",
      "Document your design decisions",
    ],
    principles: [
      "A design system starts with shared user needs, not a library of attractive screens. Record the most frequent journeys and identify where people hesitate.",
      "Interview notes become useful when observations are separated from assumptions. Group repeated needs, then write a problem statement using the customer’s own words.",
      "Use size, weight and spacing to make the most important action obvious. Limit competing focal points and test the hierarchy without relying on colour.",
      "Define semantic tokens for surface, text, action and feedback. A component should specify its states, keyboard behavior and content constraints, as well as its appearance.",
      "Test contrast, focus order, visible labels and error recovery. A consistent component can still exclude people if its interaction is inaccessible.",
      "Document why a pattern exists and when to use it. Include an example, an exception and a version note so teams can make consistent decisions.",
    ],
    exercise:
      "Sketch a signup form with default, focus, error and success states. Annotate the reading order and explain which tokens each state uses.",
    caseStudy:
      "Juniper Studio needs one consistent booking experience across its website and customer portal.",
    questions: [
      [
        "Which token name best communicates intent?",
        "text-muted",
        "purple-300",
        "A semantic token describes its purpose rather than its current colour.",
      ],
      [
        "What should a component specification include?",
        "Interaction states and keyboard behavior",
        "Only a polished screenshot",
        "Components describe behavior and accessibility as well as appearance.",
      ],
      [
        "How can hierarchy remain clear without colour?",
        "Use spacing, size and font weight",
        "Use more saturated backgrounds",
        "Multiple visual cues keep hierarchy understandable.",
      ],
    ],
  },
  Development: {
    terms: [
      "Start with a clear problem",
      "Research & discovery",
      "Build semantic interfaces",
      "Connect a secure REST API",
      "Test the important boundaries",
      "Ship a resilient application",
    ],
    principles: [
      "Write the user story before selecting a framework. Identify the browser, API and database boundaries and define a useful success response.",
      "Inspect the data shape and failure modes. Design loading, empty, validation and permission states alongside the successful path.",
      "Use semantic HTML, associated labels and real buttons. Keep state close to its owner and derive values rather than storing duplicate copies.",
      "Validate every request on the server. Authenticate the caller and scope each query to its authorized user or workspace before accessing a record.",
      "Test outcomes across boundaries: a browser action should create the expected database record, and an unauthorized request should leave it unchanged.",
      "Use environment variables, health checks and reproducible builds. A deployment is complete only after the real application workflow has been verified.",
    ],
    exercise:
      "Describe a POST /enrollments request. Write its validation rules, authorization checks, success payload and two meaningful error responses.",
    caseStudy:
      "Juniper Studio is replacing a spreadsheet booking process with an accessible browser application.",
    questions: [
      [
        "Where must authorization be enforced?",
        "On the server for every protected operation",
        "Only by hiding buttons",
        "A client can be bypassed, so the server is the security boundary.",
      ],
      [
        "What is the best control for an action?",
        "A semantic button with a clear label",
        "A clickable paragraph",
        "Native controls provide keyboard behavior and accessible meaning.",
      ],
      [
        "Which test provides useful boundary coverage?",
        "Verify an API call persists an authorized record",
        "Assert a component repeats its input props",
        "Outcome tests detect failures in the behavior people rely on.",
      ],
    ],
  },
  Marketing: {
    terms: [
      "Start with a clear problem",
      "Research & discovery",
      "Shape a clear value proposition",
      "Choose a purposeful channel",
      "Run a measurable experiment",
      "Tell the story of your results",
    ],
    principles: [
      "Begin with a specific audience and a concrete problem. A useful brief names the customer, their situation and the change your offer makes possible.",
      "Listen for repeated language in fictional customer interviews. Distinguish what people say they prefer from the actions that indicate real intent.",
      "Explain the benefit before listing features. Support a focused claim with a believable example and a clear next step.",
      "Choose a channel that matches the audience’s existing behavior. Write content for that context rather than copying one message everywhere.",
      "Define the primary conversion and a baseline before launching a test. Change one meaningful variable and avoid drawing conclusions from tiny samples.",
      "Report outcomes, uncertainty and what you learned. A useful marketing review connects activity to customer value rather than celebrating reach alone.",
    ],
    exercise:
      "Write a three-sentence campaign brief, two headline variants and a measurement plan that defines one conversion and one guardrail.",
    caseStudy:
      "Juniper Studio is introducing a fictional workshop series to local creative business owners.",
    questions: [
      [
        "What should a value proposition lead with?",
        "A concrete customer benefit",
        "A long list of technical features",
        "Benefits connect an offer to the outcome the audience wants.",
      ],
      [
        "When should you define a primary conversion?",
        "Before running the campaign",
        "After seeing which metric looks best",
        "Predefined metrics make experiments more honest and useful.",
      ],
      [
        "What makes a channel appropriate?",
        "It matches audience behavior and intent",
        "It has the newest features",
        "A channel is useful when it reaches the right audience in the right context.",
      ],
    ],
  },
  Business: {
    terms: [
      "Start with a clear problem",
      "Research & discovery",
      "Set a meaningful business goal",
      "Build a sustainable operating plan",
      "Review evidence & tradeoffs",
      "Present a confident recommendation",
    ],
    principles: [
      "Separate the customer problem from your proposed solution. Define the decision you need to make and the evidence that would change your mind.",
      "Use discovery conversations to understand current behavior, existing alternatives and the cost of the problem. Avoid questions that invite polite agreement.",
      "Write a measurable goal with an owner and a review date. Identify a leading indicator you can influence and a lagging outcome that matters.",
      "Map cash inflows and outflows by month. Revenue is not cash in the bank; payment timing and fixed commitments affect runway.",
      "Compare options using explicit criteria such as customer value, cost, risk and reversibility. Document assumptions instead of hiding them in a forecast.",
      "Present the recommendation, supporting evidence and the next reversible step. Explain what would trigger a change in direction.",
    ],
    exercise:
      "Prepare a one-page recommendation for a new workshop. Include a goal, fictional costs in integer minor currency units, risks and a two-week validation step.",
    caseStudy:
      "Juniper Studio is deciding whether to expand its fictional creative workshop business.",
    questions: [
      [
        "Why can a profitable business still run short of cash?",
        "Cash collection and expenses occur at different times",
        "Profit and cash are always identical",
        "Payment timing matters independently of reported profit.",
      ],
      [
        "What belongs in a useful goal?",
        "An owner, a measurable outcome and a review date",
        "An ambitious phrase with no deadline",
        "Clear ownership and measurement make progress reviewable.",
      ],
      [
        "What is a strong discovery question?",
        "How did you solve this problem last time?",
        "Would you buy our brilliant new idea?",
        "Past behavior produces more useful evidence than leading hypotheticals.",
      ],
    ],
  },
  Communication: {
    terms: [
      "Start with a clear problem",
      "Research & discovery",
      "Structure a memorable message",
      "Use language with intention",
      "Listen, rehearse & refine",
      "Deliver with clarity & confidence",
    ],
    principles: [
      "Decide what your audience should understand or do after the conversation. A clear purpose makes it easier to choose what to leave out.",
      "Understand the audience’s context, vocabulary and concerns. Listen for the question beneath the question before preparing a response.",
      "Lead with the main point, support it with a concrete example, and close with a clear next step. One connected argument is stronger than a list of unrelated facts.",
      "Use familiar words and active verbs. Replace vague assurances with specific actions and describe uncertainty honestly.",
      "Rehearse aloud and invite someone to explain your message back to you. If their summary differs from your intention, refine the structure.",
      "Pause between ideas, make room for questions and adapt your pace. Confidence comes from preparation and attention to the audience.",
    ],
    exercise:
      "Turn a five-paragraph project update into a 90-second spoken briefing: outcome, evidence, risk and next step.",
    caseStudy:
      "Juniper Studio needs a clear project update for a fictional client with little technical background.",
    questions: [
      [
        "What should lead a short update?",
        "The main point and its implication",
        "Every detail in chronological order",
        "A clear main point gives supporting detail a purpose.",
      ],
      [
        "How can you test whether a message is clear?",
        "Ask someone to explain it back",
        "Count the number of long words",
        "A listener’s summary reveals gaps in understanding.",
      ],
      [
        "What improves listening?",
        "Clarify the concern before responding",
        "Prepare a reply while the other person speaks",
        "Clarification reduces assumptions and makes a response more useful.",
      ],
    ],
  },
  "Data & Analytics": {
    terms: [
      "Start with a clear problem",
      "Research & discovery",
      "Explore document data",
      "Define reliable metrics",
      "Find patterns without overclaiming",
      "Tell a useful data story",
    ],
    principles: [
      "Start with a decision, not a dashboard. Define the question, the population and the time period before selecting a chart.",
      "Inspect missing values, duplicate records and inconsistent units. Record the source and limitations of each field before drawing conclusions.",
      "Document records can embed related details or reference other collections. Choose a shape that supports the actual access pattern and validation rules.",
      "Write a metric definition with a numerator, denominator, timezone and exclusion rules. A rate without a clear denominator can mislead.",
      "Compare distributions and segments rather than relying on one average. Correlation suggests a relationship but does not establish causation.",
      "Choose a chart suited to the question and annotate its limits. Explain what changed, why it matters and what the team should investigate next.",
    ],
    exercise:
      "Define a course completion rate, including which enrollments count, how required assessments affect completion and how to handle newly enrolled students.",
    caseStudy:
      "Juniper Studio wants to understand which fictional workshop participants return for another session.",
    questions: [
      [
        "What must a rate clearly define?",
        "Its numerator and denominator",
        "Only a colourful chart title",
        "A defined numerator and denominator make a rate interpretable.",
      ],
      [
        "Does correlation prove causation?",
        "No, other explanations may exist",
        "Yes, whenever two metrics move together",
        "Confounding factors and chance can create correlations.",
      ],
      [
        "What should you check before analysis?",
        "Missing values, duplicates and units",
        "Only the largest numbers",
        "Data quality affects every later conclusion.",
      ],
    ],
  },
  Photography: {
    terms: [
      "Start with a clear problem",
      "Research & discovery",
      "Understand light & exposure",
      "Compose with intention",
      "Review focus, colour & expression",
      "Build a coherent visual story",
    ],
    principles: [
      "Decide what you want a photograph to communicate. A clear intention guides your choices about light, framing and the moment to capture.",
      "Observe how light changes through the day. Look at direction, softness and the relationship between the subject and the background.",
      "Aperture, shutter speed and sensitivity work together to control exposure. Changing one setting can also change depth of field, motion or noise.",
      "Simplify the frame and pay attention to edges. Use contrast, leading lines and negative space to guide attention toward the subject.",
      "Review sharpness where it matters and compare colour consistently. For portraits, a comfortable subject and an authentic expression matter more than a rigid pose.",
      "Select a small set of images that work together. Explain what each frame contributes and remove images that repeat the same idea.",
    ],
    exercise:
      "Create three fictional shot plans for the same window-lit portrait: a wide context view, a medium portrait and a close detail. Explain your framing choices.",
    caseStudy:
      "Juniper Studio is planning a fictional natural-light portrait series for its educators.",
    questions: [
      [
        "What can a slower shutter speed introduce?",
        "Motion blur",
        "A guaranteed sharper moving subject",
        "A longer exposure records more movement.",
      ],
      [
        "What should lead a composition decision?",
        "The intended subject and visual story",
        "Filling every empty space",
        "Composition guides attention toward the intended meaning.",
      ],
      [
        "What usually produces softer light?",
        "A large light source relative to the subject",
        "A tiny direct light far away",
        "The apparent size of a source affects shadow softness.",
      ],
    ],
  },
  "Personal Growth": {
    terms: [
      "Start with a clear problem",
      "Research & discovery",
      "Choose a small repeatable habit",
      "Protect a focused work session",
      "Reflect without self-judgment",
      "Build a routine that lasts",
    ],
    principles: [
      "Choose a meaningful direction rather than trying to optimize every part of life. A small, clear priority makes it easier to begin.",
      "Observe your current routines and energy levels without judging them. Identify the moments when friction or distraction interrupts your intentions.",
      "Attach a small action to an existing cue. Make the first step easy enough to do on an ordinary busy day.",
      "Define one task for a focused session and remove avoidable interruptions. Leave space for rest and realistic transitions.",
      "Review what happened, what helped and what created friction. Use the information to adjust the environment rather than assigning blame.",
      "Build a routine that can recover after disruption. Consistency is the ability to return, not a promise never to miss a day.",
    ],
    exercise:
      "Design a ten-minute learning habit. Name the cue, the smallest action, the friction you will remove and how you will restart after a missed day.",
    caseStudy:
      "A fictional Juniper Studio team member wants to make steady time for learning alongside client work.",
    questions: [
      [
        "What helps a new habit begin?",
        "A clear cue and a small repeatable action",
        "An unrealistic daily target",
        "Small actions attached to existing cues reduce friction.",
      ],
      [
        "What is a useful response to a missed day?",
        "Return to a manageable next step",
        "Abandon the routine entirely",
        "A resilient routine includes a way to restart.",
      ],
      [
        "What should a reflection focus on?",
        "What helped and what to adjust",
        "Blame and perfect streaks",
        "Practical reflection turns experience into a better next step.",
      ],
    ],
  },
};
export function sampleLesson(category: string, title: string, index: number) {
  const subject = subjects[category] || subjects.Design;
  return `## ${index === 0 ? "Start with the right problem" : subject.terms[index]}\n\n${subject.principles[index]}\n\n### A practical example\n\n${subject.caseStudy} In ${title.toLowerCase()}, use this scenario to connect the concept to an actual decision. Write down your assumptions before choosing an approach.\n\n### Put it into practice\n\n${subject.exercise}\n\n1. Write your first response without trying to make it perfect.\n2. Explain the decision using the principle in this lesson.\n3. Ask a colleague what is unclear, then revise one specific detail.\n\n### A moment to reflect\n\nWhat changed between your first attempt and your revised version? Record one thing you would use on your next project. Small, thoughtful improvements are the point of this exercise.`;
}
export function subjectQuestions(category: string, quizIndex: number) {
  const subject = subjects[category] || subjects.Design;
  return Array.from({ length: 3 }, (_, i) => {
    const [prompt, correct, incorrect, explanation] =
      subject.questions[(i + quizIndex - 1) % subject.questions.length];
    const flipped = (i + quizIndex) % 2 === 0;
    return {
      prompt,
      type: "multiple-choice",
      options: flipped
        ? [{ text: incorrect }, { text: correct }]
        : [{ text: correct }, { text: incorrect }],
      correctOption: flipped ? 1 : 0,
      explanation,
    };
  });
}
