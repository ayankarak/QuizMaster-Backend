import { z } from "zod";

const generatedQuestionSchema = z.object({
  questionText: z
    .string()
    .trim()
    .min(5, "Question must contain at least 5 characters"),

  options: z
    .object({
      A: z.string().trim().min(1),
      B: z.string().trim().min(1),
      C: z.string().trim().min(1),
      D: z.string().trim().min(1),
    })
    .strict(),

  correctAnswer: z.enum(["A", "B", "C", "D"]),

  explanation: z
    .string()
    .trim()
    .min(1, "Explanation cannot be empty"),
}).strict();

const generatedQuestionsSchema = z
  .array(generatedQuestionSchema)
  .min(1, "At least one question is required")
  .max(20, "Maximum 20 questions are allowed");

export default generatedQuestionsSchema;
