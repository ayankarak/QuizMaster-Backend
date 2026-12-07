import QuizAttemptService from "../services/quiz-attempt.service.js";
import asyncHandler from "../utils/helper/asyncHandler.js";

const QuizAttemptController = {
    // Start a quiz attempt, or resume / report the existing one.
    // 201 when a new attempt was created, otherwise 200.
    startAttempt: asyncHandler(async (req, res) => {
        const { quizId } = req.params;

        const session = await QuizAttemptService.startAttempt(
            req.user.id,
            quizId
        );

        let message = "Quiz attempt started successfully";

        if (!session.created) {
            message =
                session.status === "IN_PROGRESS"
                    ? "Quiz attempt resumed successfully"
                    : "Quiz attempt already completed";
        }

        res.status(session.created ? 201 : 200).json({
            success: true,
            message,
            data: session,
        });
    }),

    // Does the student already have an attempt for this quiz?
    getQuizAttemptStatus: asyncHandler(async (req, res) => {
        const { quizId } = req.params;

        const status = await QuizAttemptService.getQuizAttemptStatus(
            req.user.id,
            quizId
        );

        res.status(200).json({
            success: true,
            message: "Quiz attempt status fetched successfully",
            data: status,
        });
    }),

    // Autosave answers
    saveAnswers: asyncHandler(async (req, res) => {
        const { attemptId } = req.params;
        const { answers } = req.body;

        const result = await QuizAttemptService.saveAnswers(
            req.user.id,
            attemptId,
            answers
        );

        res.status(200).json({
            success: true,
            message: "Answers saved successfully",
            data: result,
        });
    }),

    // Resume an attempt by ID
    resumeAttempt: asyncHandler(async (req, res) => {
        const { attemptId } = req.params;

        const session = await QuizAttemptService.resumeAttempt(
            req.user.id,
            attemptId
        );

        res.status(200).json({
            success: true,
            message:
                session.status === "IN_PROGRESS"
                    ? "Quiz attempt resumed successfully"
                    : "Quiz attempt already completed",
            data: session,
        });
    }),

    // Submit a quiz attempt
    submitAttempt: asyncHandler(async (req, res) => {
        const { attemptId } = req.params;
        const { answers } = req.body;

        const result = await QuizAttemptService.submitAttempt(
            req.user.id,
            attemptId,
            answers
        );

        res.status(200).json({
            success: true,
            message: result.alreadySubmitted
                ? "Quiz attempt was already submitted"
                : "Quiz submitted successfully",
            data: result,
        });
    }),

    getAttemptResult: asyncHandler(async (req, res) => {
        const { attemptId } = req.params;

        const result = await QuizAttemptService.getAttemptResult(
            req.user.id,
            attemptId
        );

        res.status(200).json({
            success: true,
            message: "Quiz result fetched successfully",
            data: result,
        });
    }),

    getMyAttempts: asyncHandler(async (req, res) => {
        const attempts = await QuizAttemptService.getMyAttempts(req.user.id);

        res.status(200).json({
            success: true,
            message: "Quiz attempt history fetched successfully",
            data: attempts,
        });
    }),
};

export default QuizAttemptController;
