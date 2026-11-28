import { z } from "zod";

const createQuizSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must contain at least 3 characters")
    .max(200, "Title cannot exceed 200 characters"),

  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters")
    .optional(),

  category: z
    .string()
    .trim()
    .min(2, "Category must contain at least 2 characters")
    .max(100, "Category cannot exceed 100 characters"),

  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),

  duration: z
    .number()
    .int("Duration must be an integer")
    .positive("Duration must be greater than zero"),

  passingMarks: z
    .number()
    .int("Passing marks must be an integer")
    .positive("Passing marks must be greater than zero"),

  showAnswers: z.boolean().optional(),
});

export default createQuizSchema;
