import { ai, GEMINI_MODEL } from "../config/gemini.js";
import AppError from "../utils/error/AppError.js";
import generatedQuestionsSchema from "../validators/quiz/generated-questions.validator.js";
import logger from "../config/logger.js";

const questionResponseSchema = {
    type: "array",
    items: {
        type: "object",
        properties: {
            questionText: {
                type: "string",
            },
            options: {
                type: "object",
                properties: {
                    A: { type: "string" },
                    B: { type: "string" },
                    C: { type: "string" },
                    D: { type: "string" },
                },
                required: ["A", "B", "C", "D"],
            },
            correctAnswer: {
                type: "string",
                enum: ["A", "B", "C", "D"],
            },
            explanation: {
                type: "string",
            },
        },
        required: [
            "questionText",
            "options",
            "correctAnswer",
            "explanation",
        ],
    },
};

const GeminiService = {
    async generateQuestions({
        topic,
        category,
        difficulty,
        questionCount,
    }) {
        const prompt = `
You are an experienced educational quiz creator.

Generate exactly ${questionCount} multiple-choice questions.

Quiz details:
- Topic: ${topic}
- Category: ${category}
- Difficulty: ${difficulty}

Instructions:
1. Generate original and educationally accurate questions.
2. Every question must have exactly four options: A, B, C, and D.
3. Only one option must be correct.
4. The correctAnswer field must contain only A, B, C, or D.
5. Provide a clear explanation for each correct answer.
6. Avoid duplicate or ambiguous questions.
7. Match the requested difficulty.
8. Do not include markdown or text outside the JSON response.
`;

        try {
            const response = await ai.models.generateContent({
                model: GEMINI_MODEL,
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseJsonSchema: questionResponseSchema,
                    temperature: 0.7,
                },
            });

            if (!response.text) {
                throw new AppError(
                    "Gemini returned an empty response",
                    502
                );
            }

            let questions;

            try {
                questions = JSON.parse(response.text);
                if (!Array.isArray(questions)) {
                    throw new AppError(
                        "Gemini response must be an array of questions",
                        502
                    );
                }
            } catch {
                throw new AppError(
                    "Gemini returned an invalid JSON response",
                    502
                );
            }


            if (questions.length !== questionCount) {
                throw new AppError(
                    "Gemini generated an unexpected number of questions",
                    502
                );
            }

            const validationResult =
                generatedQuestionsSchema.safeParse(questions);

            if (!validationResult.success) {
                throw new AppError(
                    "Gemini generated questions with an invalid structure",
                    502
                );
            }

            return validationResult.data;

        } catch (error) {
            logger.error(
                {
                    name: error.name,
                    message: error.message,
                    status: error.status,
                    code: error.code,
                    details: error.details,
                },
                "Gemini API generation failed"
            );

            if (error instanceof AppError) {
                throw error;
            }

            throw new AppError(
                "Unable to generate questions using Gemini. Please try again.",
                502
            );
        }
    },
};

export default GeminiService;
