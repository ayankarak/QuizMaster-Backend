
import { z } from "zod";

const generateQuizSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(3, "Topic must contain at least 3 characters")
    .max(150, "Topic cannot exceed 150 characters"),

  category: z
    .string()
    .trim()
    .min(2, "Category must contain at least 2 characters")
    .max(100, "Category cannot exceed 100 characters"),

  difficulty: z.enum(
    ["EASY", "MEDIUM", "HARD"],
    {
      message: "Difficulty must be EASY, MEDIUM, or HARD",
    }
  ),

  questionCount: z
    .number()
    .int("Question count must be an integer")
    .refine(
      (value) => [5, 10, 15, 20].includes(value),
      "Question count must be 5, 10, 15, or 20"
    ),
});

export default generateQuizSchema;
