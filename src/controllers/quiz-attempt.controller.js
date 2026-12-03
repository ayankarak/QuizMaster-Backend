import QuizAttemptService from "../services/quiz-attempt.service.js";
import asyncHandler from "../utils/helper/asyncHandler.js";

const QuizAttemptController = {
    // Start a quiz attempt
    startAttempt: asyncHandler(async (req, res) => {
        const { quizId } = req.params;

        const attempt = await QuizAttemptService.startAttempt(
            req.user.id,
            Number(quizId)
        );

        res.status(201).json({
            success: true,
            message: "Quiz attempt started successfully",
            data: attempt,
        });
    }),

    // Submit a quiz attempt
    submitAttempt: asyncHandler(async (req, res) => {
        const { attemptId } = req.params;
        const { answers } = req.body;

        const result = await QuizAttemptService.submitAttempt(
            req.user.id,
            Number(attemptId),
            answers
        );

        res.status(200).json({
            success: true,
            message: "Quiz submitted successfully",
            data: result,
        });
    }),

    getAttemptResult: asyncHandler(async (req, res) => {
        const { attemptId } = req.params;

        const result = await QuizAttemptService.getAttemptResult(
            req.user.id,
            Number(attemptId)
        );

        res.status(200).json({
            success: true,
            message: "Quiz result fetched successfully",
            data: result,
        });
    }),

    getMyAttempts: asyncHandler(async (req, res) => {
        const attempts = await QuizAttemptService.getMyAttempts(
            req.user.id
        );

        res.status(200).json({
            success: true,
            message: "Quiz attempt history fetched successfully",
            data: attempts,
        });
    }),

    saveAnswers: asyncHandler(async (req, res) => {
        const { attemptId } = req.params;
        const { answers } = req.body;

        const result = await QuizAttemptService.saveAnswers(
            req.user.id,
            Number(attemptId),
            answers
        );

        res.status(200).json({
            success: true,
            message: "Answers saved successfully",
            data: result,
        });
    }),

    resumeAttempt: asyncHandler(async (req, res) => {
        const { attemptId } = req.params;

        const result = await QuizAttemptService.resumeAttempt(
            req.user.id,
            Number(attemptId)
        );

        res.status(200).json({
            success: true,
            message: result.expired
                ? "Quiz attempt expired"
                : "Quiz attempt resumed successfully",
            data: result,
        });
    }),


};

export default QuizAttemptController;
