import { z } from "zod";

const updateQuizSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3)
      .max(200)
      .optional(),

    description: z
      .string()
      .trim()
      .max(2000)
      .nullable()
      .optional(),

    category: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),

    difficulty: z
      .enum(["EASY", "MEDIUM", "HARD"])
      .optional(),

    duration: z
      .number()
      .int()
      .positive()
      .optional(),

    passingMarks: z
      .number()
      .int()
      .positive()
      .optional(),

    showAnswers: z.boolean().optional(),

    status: z
      .enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"])
      .optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field is required to update a quiz",
    }
  );

export default updateQuizSchema;
