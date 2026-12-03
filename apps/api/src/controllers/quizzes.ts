import type { Request, Response } from "express";
import { z } from "zod";
import { Course, Quiz, QuizAttempt, transaction } from "../models/index.js";
import { AppError, scope, own } from "../utils.js";
import {
  audit,
  getCourse,
  enrollment,
  maybeCertificate,
  quizPublic,
  grade,
} from "../services/learning.js";
import { id } from "../validators/index.js";

async function learnerQuiz(req: Request) {
  const quiz = await Quiz.findOne({ ...scope(req), _id: req.params.id });
  if (!quiz) throw new AppError(404, "Assessment not found.");
  await getCourse(req, String(quiz.course));
  await enrollment(req, String(quiz.course));
  return quiz;
}

export async function quizDetail(req: Request, res: Response) {
  const q = await learnerQuiz(req);
  res.json(quizPublic(q));
}

export async function quizStart(req: Request, res: Response) {
  const q = await learnerQuiz(req);
  const attempt = await transaction(async (session) => {
    const attempts = await QuizAttempt.find({ ...own(req), quiz: q._id })
      .sort({ number: -1 })
      .select("+snapshot")
      .session(session);
    const active = attempts.find(
      (a) => !a.submittedAt && +a.expiresAt > Date.now(),
    );
    if (active) return active;
    if (attempts.length >= q.maxAttempts)
      throw new AppError(
        409,
        "You have used all attempts for this assessment.",
      );
    const start = new Date();
    const [a] = await QuizAttempt.create(
      [
        {
          ...own(req),
          quiz: q._id,
          course: q.course,
          number: attempts.length + 1,
          startedAt: start,
          expiresAt: new Date(+start + q.timeLimitSeconds * 1000),
          snapshot: q.toObject(),
        },
      ],
      { session },
    );
    await audit(req, "quiz.started", String(q._id), undefined, session);
    return a;
  });
  res.status(201).json({
    _id: attempt._id,
    number: attempt.number,
    expiresAt: attempt.expiresAt,
    quiz: quizPublic(attempt.snapshot),
  });
}

export async function quizSubmit(req: Request, res: Response) {
  const data = z
    .object({
      answers: z
        .array(
          z.object({
            question: id,
            selectedOption: z.number().int().min(0).max(5),
          }),
        )
        .max(50),
    })
    .parse(req.body);
  if (new Set(data.answers.map((a) => a.question)).size !== data.answers.length)
    throw new AppError(400, "Answer each question only once.");
  const result = await transaction(async (session) => {
    const a = await QuizAttempt.findOne({ ...own(req), _id: req.params.id })
      .select("+snapshot")
      .session(session);
    if (!a) throw new AppError(404, "Attempt not found.");
    const snapshot = a.snapshot;
    if (!snapshot)
      throw new AppError(
        409,
        "This seeded historical attempt cannot be resubmitted.",
      );
    if (!a.submittedAt) {
      if (
        data.answers.some(
          (answer) =>
            !snapshot.questions.some(
              (q: any) =>
                String(q._id) === answer.question &&
                answer.selectedOption < q.options.length,
            ),
        )
      )
        throw new AppError(400, "An answer does not match this assessment.");
      const expired = Date.now() > +a.expiresAt;
      const graded = grade(snapshot.questions, expired ? [] : data.answers);
      a.answers = graded.answers;
      a.score = graded.score;
      a.passed = graded.score >= snapshot.passScore;
      a.submittedAt = new Date();
      await a.save({ session });
      const course = await Course.findOne({
        ...scope(req),
        _id: a.course,
      }).session(session);
      await maybeCertificate(req, course, session);
      await audit(
        req,
        "quiz.submitted",
        String(a._id),
        { score: a.score, expired },
        session,
      );
    }
    return {
      attempt: {
        _id: a._id,
        score: a.score,
        passed: a.passed,
        number: a.number,
        submittedAt: a.submittedAt,
        expired: +a.submittedAt > +a.expiresAt,
      },
      feedback: snapshot.questions.map((q: any) => ({
        question: q._id,
        prompt: q.prompt,
        explanation: q.explanation,
        correctOption: q.correctOption,
        options: q.options,
        selectedOption:
          a.answers.find((ans: any) => String(ans.question) === String(q._id))
            ?.selectedOption ?? -1,
      })),
    };
  });
  res.json(result);
}

export async function quizHistory(req: Request, res: Response) {
  await learnerQuiz(req);
  res.json(
    await QuizAttempt.find({ ...own(req), quiz: req.params.id })
      .select("-answers")
      .sort({ number: -1 }),
  );
}
