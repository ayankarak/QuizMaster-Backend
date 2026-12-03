import { z } from "zod";

export const startAttemptSchema = z.object({
    params: z.object({
        quizId: z.coerce
            .number()
            .int("Quiz ID must be an integer")
            .positive("Quiz ID must be positive"),
    }),
});
