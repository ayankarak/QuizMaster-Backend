import { z } from "zod";

export const submitAttemptParamsSchema = z.object({
    attemptId: z.coerce
        .number()
        .int("Attempt ID must be an integer")
        .positive("Attempt ID must be positive"),
});

export const submitAttemptSchema = z.object({
    answers: z.record(
        z.string(),
        z.enum(["A", "B", "C", "D"]).nullable()
    ),
});
