import QuizRepository from "../repositories/quiz.repository.js";
import QuizAttemptRepository from "../repositories/quiz-attempt.repository.js";

import startAttemptDTO from "../dto/quiz-attempt/start-attempt.dto.js";
import submitAttemptDTO from "../dto/quiz-attempt/submit-attempt.dto.js";

import AppError from "../utils/error/AppError.js";
import logger from "../config/logger.js";
import attemptResultDTO from "../dto/quiz-attempt/attempt-result.dto.js";
import attemptHistoryDTO from "../dto/quiz-attempt/attempt-history.dto.js";
import resumeAttemptDTO from "../dto/quiz-attempt/resume-attempt.dto.js";

const calculateScore = (questions, answers = {}) =>
    questions.reduce(
        (total, question) =>
            answers[String(question.questionId)] === question.correctAnswer
                ? total + question.marks
                : total,
        0
    );

// A student already has an attempt for this quiz:
// resume it if it is still running, otherwise explain why they cannot start.
const handleExistingAttempt = async (attempt, quiz) => {
    const now = new Date();

    if (
        attempt.status === "IN_PROGRESS" &&
        now < new Date(attempt.expiresAt)
    ) {
        return startAttemptDTO(attempt, quiz);
    }

    let finalAttempt = attempt;

    // Time ran out while the student was away: finalize it now
    if (attempt.status === "IN_PROGRESS") {
        finalAttempt = await QuizAttemptRepository.update(attempt.id, {
            score: calculateScore(
                attempt.questionsSnapshot,
                attempt.answers
            ),
            submittedAt: now,
            status: "EXPIRED",
        });
    }

    throw new AppError("You have already attempted this quiz", 409, {
        attemptId: finalAttempt.id,
        status: finalAttempt.status,
    });
};

const QuizAttemptService = {
    // Start a quiz attempt, or resume the student's running attempt.
    // Returns { attempt, created }.
    async startAttempt(userId, quizId) {
        const quiz = await QuizRepository.findByIdWithQuestions(quizId);

        if (!quiz) {
            throw new AppError("Quiz not found or not available", 404);
        }

        // Check existing attempt first so a refresh still resumes even if
        // the quiz was unpublished mid-attempt.
        const existingAttempt =
            await QuizAttemptRepository.findByStudentAndQuiz(
                userId,
                quizId
            );

        if (existingAttempt) {
            return {
                attempt: await handleExistingAttempt(existingAttempt, quiz),
                created: false,
            };
        }

        if (quiz.status !== "PUBLISHED") {
            throw new AppError("Quiz not found or not available", 404);
        }

        if (!quiz.questions || quiz.questions.length === 0) {
            throw new AppError("This quiz has no questions", 400);
        }

        // Business rule: 4 minutes per question, calculated on the server
        const startedAt = new Date();
        const durationMinutes = quiz.questions.length * 4;
        const expiresAt = new Date(
            startedAt.getTime() + durationMinutes * 60 * 1000
        );

        // Save a snapshot so later quiz edits do not affect this attempt
        const questionsSnapshot = quiz.questions.map((question) => ({
            questionId: question.id,
            questionText: question.questionText,
            options: question.options,
            correctAnswer: question.correctAnswer,
            explanation: question.explanation,
            questionNumber: question.questionNumber,
            marks: question.marks,
        }));

        let attempt;

        try {
            attempt = await QuizAttemptRepository.create({
                userId,
                quizId,
                answers: {},
                questionsSnapshot,
                startedAt,
                expiresAt,
                totalMarks: questionsSnapshot.reduce(
                    (total, question) => total + question.marks,
                    0
                ),
                status: "IN_PROGRESS",
            });
        } catch (error) {
            // Two simultaneous requests: the DB unique constraint stopped
            // the second one. Return the attempt the first one created.
            if (error.name === "SequelizeUniqueConstraintError") {
                const winner =
                    await QuizAttemptRepository.findByStudentAndQuiz(
                        userId,
                        quizId
                    );

                if (winner) {
                    return {
                        attempt: await handleExistingAttempt(winner, quiz),
                        created: false,
                    };
                }
            }

            throw error;
        }

        logger.info(
            { attemptId: attempt.id, userId, quizId },
            "Quiz attempt started"
        );

        // DTO excludes correct answers and explanations
        return { attempt: startAttemptDTO(attempt, quiz), created: true };
    },

    // Submit a quiz attempt
    async submitAttempt(userId, attemptId, answers) {
        const attempt = await QuizAttemptRepository.findById(attemptId);

        if (!attempt || attempt.userId !== userId) {
            throw new AppError("Quiz attempt not found", 404);
        }

        if (attempt.status !== "IN_PROGRESS") {
            throw new AppError(
                "This quiz attempt has already ended",
                400
            );
        }

        // Validate the answers object
        if (
            !answers ||
            typeof answers !== "object" ||
            Array.isArray(answers)
        ) {
            throw new AppError("Invalid answers format", 400);
        }

        const questions = attempt.questionsSnapshot;

        const validQuestionIds = new Set(
            questions.map((question) => String(question.questionId))
        );

        // Validate question IDs and selected options
        for (const [questionId, selectedAnswer] of Object.entries(answers)) {
            if (!validQuestionIds.has(String(questionId))) {
                throw new AppError(
                    "Invalid question ID in answers",
                    400
                );
            }

            if (
                selectedAnswer !== null &&
                !["A", "B", "C", "D"].includes(selectedAnswer)
            ) {
                throw new AppError(
                    "Invalid answer option",
                    400
                );
            }
        }

        // Check whether the attempt has expired
        const now = new Date();

        const isExpired =
            now >= new Date(attempt.expiresAt);

        // Calculate score on the backend
        let score = 0;

        for (const question of questions) {
            const selectedAnswer =
                answers[String(question.questionId)];

            if (selectedAnswer === question.correctAnswer) {
                score += question.marks;
            }
        }

        // Save the final attempt
        const updatedAttempt = await QuizAttemptRepository.update(
            attemptId,
            {
                answers,
                score,
                submittedAt: now,
                status: isExpired ? "EXPIRED" : "SUBMITTED",
            }
        );

        logger.info(
            {
                attemptId,
                userId,
                score,
                totalMarks: attempt.totalMarks,
                status: updatedAttempt.status,
            },
            "Quiz attempt submitted"
        );

        // DTO handles the response structure
        return submitAttemptDTO(updatedAttempt);
    },

    async getAttemptResult(userId, attemptId) {
        const attempt =
            await QuizAttemptRepository.findByIdWithQuiz(attemptId);

        if (!attempt || attempt.userId !== userId) {
            throw new AppError("Quiz attempt not found", 404);
        }

        if (attempt.status === "IN_PROGRESS") {
            throw new AppError(
                "You must submit the quiz before viewing the result",
                400
            );
        }

        return attemptResultDTO(attempt);
    },

    async getMyAttempts(userId) {
        const attempts =
            await QuizAttemptRepository.findByStudentWithQuiz(userId);
        return attempts.map(attemptHistoryDTO);
    },

    async saveAnswers(userId, attemptId, answers) {
        const attempt = await QuizAttemptRepository.findById(attemptId);

        if (!attempt || attempt.userId !== userId) {
            throw new AppError("Quiz attempt not found", 404);
        }

        if (attempt.status !== "IN_PROGRESS") {
            throw new AppError("This quiz attempt has already ended", 400);
        }

        if (
            !answers ||
            typeof answers !== "object" ||
            Array.isArray(answers)
        ) {
            throw new AppError("Invalid answers format", 400);
        }

        const questions = attempt.questionsSnapshot;

        const validQuestionIds = new Set(
            questions.map((question) => String(question.questionId))
        );

        for (const [questionId, selectedAnswer] of Object.entries(answers)) {
            if (!validQuestionIds.has(questionId)) {
                throw new AppError("Invalid question ID in answers", 400);
            }

            if (
                selectedAnswer !== null &&
                !["A", "B", "C", "D"].includes(selectedAnswer)
            ) {
                throw new AppError("Invalid answer option", 400);
            }
        }

        // Server-side expiry check
        if (new Date() >= new Date(attempt.expiresAt)) {
            throw new AppError(
                "Time is up. Please submit your quiz.",
                400
            );
        }

        // Merge with previously saved answers
        const updatedAnswers = {
            ...attempt.answers,
            ...answers,
        };

        const updatedAttempt = await QuizAttemptRepository.update(
            attemptId,
            { answers: updatedAnswers }
        );

        logger.info(
            { attemptId, userId },
            "Quiz answers autosaved"
        );

        return {
            attemptId: updatedAttempt.id,
            saved: true,
            savedAt: new Date(),
        };
    },

    async resumeAttempt(userId, attemptId) {
        const attempt =
            await QuizAttemptRepository.findByIdWithQuiz(attemptId);

        if (!attempt || attempt.userId !== userId) {
            throw new AppError("Quiz attempt not found", 404);
        }

        if (attempt.status !== "IN_PROGRESS") {
            throw new AppError("This quiz attempt has already ended", 400);
        }

        const now = new Date();
        const isExpired = now >= new Date(attempt.expiresAt);

        if (isExpired) {
            const questions = attempt.questionsSnapshot;
            const answers = attempt.answers || {};

            const score = questions.reduce((total, question) => {
                const selectedAnswer =
                    answers[String(question.questionId)];

                return selectedAnswer === question.correctAnswer
                    ? total + question.marks
                    : total;
            }, 0);

            const updatedAttempt = await QuizAttemptRepository.update(
                attemptId,
                {
                    score,
                    submittedAt: now,
                    status: "EXPIRED",
                }
            );

            logger.info(
                {
                    attemptId,
                    userId,
                    score,
                    totalMarks: attempt.totalMarks,
                },
                "Expired quiz attempt finalized"
            );

            return {
                expired: true,
                result: submitAttemptDTO(updatedAttempt),
            };
        }

        return {
            expired: false,
            data: resumeAttemptDTO(attempt),
        };
    },

};

export default QuizAttemptService;
