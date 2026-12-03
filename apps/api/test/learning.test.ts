import { describe, it, expect } from "vitest";
import { grade, quizPublic } from "../src/services/learning.js";
import { courseInput } from "../src/validators/index.js";
describe("server grading", () => {
  const questions = [
    { _id: "a", correctOption: 1 },
    { _id: "b", correctOption: 0 },
    { _id: "c", correctOption: 2 },
  ];
  it("grades answers and accounts for unanswered questions", () => {
    expect(
      grade(questions, [
        { question: "a", selectedOption: 1 },
        { question: "b", selectedOption: 1 },
      ]).score,
    ).toBe(33);
    expect(grade(questions, []).score).toBe(0);
  });
  it("does not expose answer keys or explanations to learners", () => {
    const q = quizPublic({
      _id: "q",
      questions: [
        {
          _id: "a",
          prompt: "Why?",
          type: "multiple-choice",
          options: [{ text: "A" }, { text: "B" }],
          correctOption: 1,
          explanation: "Secret answer",
        },
      ],
    });
    expect(JSON.stringify(q)).not.toMatch(
      /correctOption|explanation|Secret answer/,
    );
  });
  it("rejects an incomplete course", () => {
    expect(courseInput.safeParse({ title: "Example" }).success).toBe(false);
  });
});
