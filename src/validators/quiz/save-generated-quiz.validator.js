import { z } from "zod";
import generatedQuestionsSchema from "./generated-questions.validator.js";

const saveGeneratedQuizSchema = z.object({
  title: z.string().trim().min(3).max(200),

  description: z.string().trim().max(2000).optional(),

  category: z.string().trim().min(2).max(100),

  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),

  duration: z.number().int().positive(),

  passingMarks: z.number().int().positive(),

  showAnswers: z.boolean().optional(),

  questions: generatedQuestionsSchema,
});

export default saveGeneratedQuizSchema;
