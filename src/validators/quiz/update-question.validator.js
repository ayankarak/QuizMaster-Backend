import { z } from "zod";

const updateQuestionSchema = z
  .object({
    questionText: z
      .string()
      .trim()
      .min(5, "Question must contain at least 5 characters")
      .optional(),

    options: z
      .object({
        A: z.string().trim().min(1, "Option A is required"),
        B: z.string().trim().min(1, "Option B is required"),
        C: z.string().trim().min(1, "Option C is required"),
        D: z.string().trim().min(1, "Option D is required"),
      })
      .strict()
      .optional(),

    correctAnswer: z
      .enum(["A", "B", "C", "D"])
      .optional(),

    explanation: z
      .string()
      .trim()
      .optional()
      .nullable(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field is required to update a question",
    }
  );

export default updateQuestionSchema;
