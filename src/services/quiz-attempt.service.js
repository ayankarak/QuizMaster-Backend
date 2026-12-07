import sequelize from "../config/database.js";

import QuizRepository from "../repositories/quiz.repository.js";
import QuizAttemptRepository from "../repositories/quiz-attempt.repository.js";

import attemptSessionDTO from "../dto/quiz-attempt/attempt-session.dto.js";
import attemptStatusDTO from "../dto/quiz-attempt/attempt-status.dto.js";
import submitAttemptDTO from "../dto/quiz-attempt/submit-attempt.dto.js";
import attemptResultDTO from "../dto/quiz-attempt/attempt-result.dto.js";
import attemptHistoryDTO from "../dto/quiz-attempt/attempt-history.dto.js";

import AppError from "../utils/error/AppError.js";
import logger from "../config/logger.js";
import {
    ATTEMPT_STATUS,
    MINUTES_PER_QUESTION,
    calculateScore,
} from "../utils/helper/attempt-metrics.js";

const VALID_OPTIONS = ["A", "B", "C", "D"];

// A submit that arrives just after the deadline (network latency, the last
// autosave being flushed) still counts its answers. After this window only
// the answers that were already saved are scored.
const SUBMIT_GRACE_MS = 15 * 1000;

const hasDeadlinePassed = (attempt, now = new Date()) =>
    now.getTime() >= new Date(attempt.expiresAt).getTime();

// A missing attempt and someone else's attempt look identical (404),
// so attempt IDs cannot be probed.
const assertOwner = (attempt, userId) => {
    if (!attempt || attempt.userId !== userId) {
        throw new AppError("Quiz attempt not found", 404);
    }
};

const attemptEndedError = (attempt) =>
    new AppError("This quiz attempt has already ended", 409, {
        code: "ATTEMPT_ENDED",
        attemptId: attempt.id,
        quizId: attempt.quizId,
        status: attempt.status,
    });

const validateAnswers = (attempt, answers) => {
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
        throw new AppError("Invalid answers format", 400);
    }

    const validQuestionIds = new Set(
        attempt.questionsSnapshot.map((question) =>
            String(question.questionId)
        )
    );

    for (const [questionId, selectedAnswer] of Object.entries(answers)) {
        if (!validQuestionIds.has(questionId)) {
            throw new AppError("Invalid question ID in answers", 400);
        }

        if (
            selectedAnswer !== null &&
            !VALID_OPTIONS.includes(selectedAnswer)
        ) {
            throw new AppError("Invalid answer option", 400);
        }
    }
};

// Incoming answers are merged over the saved ones. A null value clears
// the answer for that question.
const mergeAnswers = (savedAnswers, incomingAnswers) => {
    const merged = { ...(savedAnswers || {}) };

    for (const [questionId, selectedAnswer] of Object.entries(
        incomingAnswers
    )) {
        if (selectedAnswer === null) {
            delete merged[questionId];
        } else {
            merged[questionId] = selectedAnswer;
        }
    }

    return merged;
};

// Must run inside a transaction while the attempt row is locked.
// The attempt ended at its deadline, so that is its submission time.
const expireLockedAttempt = (attempt, transaction) =>
    QuizAttemptRepository.update(
        attempt.id,
        {
            score: calculateScore(attempt.questionsSnapshot, attempt.answers),
            submittedAt: attempt.expiresAt,
            status: ATTEMPT_STATUS.EXPIRED,
        },
        transaction
    );

// Finalizes an attempt whose deadline passed while the student was away.
// Safe to call repeatedly and from concurrent requests.
const finalizeIfExpired = (attemptId) =>
    sequelize.transaction(async (transaction) => {
        const attempt = await QuizAttemptRepository.findByIdForUpdate(
            attemptId,
            transaction
        );

        if (
            !attempt ||
            attempt.status !== ATTEMPT_STATUS.IN_PROGRESS ||
            !hasDeadlinePassed(attempt)
        ) {
            return attempt;
        }

        const expired = await expireLockedAttempt(attempt, transaction);

        logger.info(
            { attemptId, userId: attempt.userId, score: expired.score },
            "Expired quiz attempt finalized"
        );

        return expired;
    });

// The student already has an attempt: resume it if it is still running,
// otherwise (submitted / expired) return its status so the client can open
// the result page.
const resolveExistingAttempt = async (existingAttempt, quiz) => {
    const attempt = await finalizeIfExpired(existingAttempt.id);

    return attemptSessionDTO(attempt, {
        title: quiz.title,
        created: false,
    });
};

const QuizAttemptService = {
    // Create the student's attempt, or return the existing one.
    // Always returns the attemptSessionDTO shape.
    async startAttempt(userId, quizId) {
        const quiz = await QuizRepository.findById(quizId);

        if (!quiz) {
            throw new AppError("Quiz not found or not available", 404);
        }

        // Existing attempts are checked before the published status so a
        // student can still resume (or open the result of) a quiz that was
        // unpublished after they started it.
        const existingAttempt =
            await QuizAttemptRepository.findByStudentAndQuiz(userId, quizId);

        if (existingAttempt) {
            return resolveExistingAttempt(existingAttempt, quiz);
        }

        if (quiz.status !== "PUBLISHED") {
            throw new AppError("Quiz not found or not available", 404);
        }

        const quizWithQuestions =
            await QuizRepository.findByIdWithQuestions(quizId);

        if (
            !quizWithQuestions.questions ||
            quizWithQuestions.questions.length === 0
        ) {
            throw new AppError("This quiz has no questions", 400);
        }

        // Business rule: 4 minutes per question, calculated on the server
        const startedAt = new Date();
        const durationMinutes =
            quizWithQuestions.questions.length * MINUTES_PER_QUESTION;
        const expiresAt = new Date(
            startedAt.getTime() + durationMinutes * 60 * 1000
        );

        // Snapshot so later quiz edits never affect this attempt
        const questionsSnapshot = quizWithQuestions.questions.map(
            (question) => ({
                questionId: question.id,
                questionText: question.questionText,
                options: question.options,
                correctAnswer: question.correctAnswer,
                explanation: question.explanation,
                questionNumber: question.questionNumber,
                marks: question.marks,
            })
        );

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
                passingMarks: quiz.passingMarks,
                status: ATTEMPT_STATUS.IN_PROGRESS,
            });
        } catch (error) {
            // Two simultaneous requests: the unique (userId, quizId)
            // constraint stopped the second one. Use the first one's attempt.
            if (error.name === "SequelizeUniqueConstraintError") {
                const winner =
                    await QuizAttemptRepository.findByStudentAndQuiz(
                        userId,
                        quizId
                    );

                if (winner) {
                    return resolveExistingAttempt(winner, quiz);
                }
            }

            throw error;
        }

        logger.info(
            { attemptId: attempt.id, userId, quizId },
            "Quiz attempt started"
        );

        return attemptSessionDTO(attempt, {
            title: quiz.title,
            created: true,
        });
    },

    // Same response shape as startAttempt, for a known attempt ID.
    async resumeAttempt(userId, attemptId) {
        const existing = await QuizAttemptRepository.findById(attemptId);
        assertOwner(existing, userId);

        await finalizeIfExpired(attemptId);

        const attempt = await QuizAttemptRepository.findByIdWithQuiz(attemptId);

        return attemptSessionDTO(attempt, {
            title: attempt.quiz?.title,
            created: false,
        });
    },

    // Tells the client whether to show Start, Resume or View Result
    async getQuizAttemptStatus(userId, quizId) {
        const existing = await QuizAttemptRepository.findByStudentAndQuiz(
            userId,
            quizId
        );

        if (!existing) {
            return attemptStatusDTO(null, quizId);
        }

        const attempt = await finalizeIfExpired(existing.id);

        return attemptStatusDTO(attempt, quizId);
    },

    // Autosave. Returns 409 (with attemptId/status) if the attempt has ended.
    async saveAnswers(userId, attemptId, answers) {
        const outcome = await sequelize.transaction(async (transaction) => {
            const attempt = await QuizAttemptRepository.findByIdForUpdate(
                attemptId,
                transaction
            );
            assertOwner(attempt, userId);

            if (attempt.status !== ATTEMPT_STATUS.IN_PROGRESS) {
                return { ended: attempt };
            }

            // Deadline passed: finalize now (this must be committed, so the
            // error is thrown after the transaction)
            if (hasDeadlinePassed(attempt)) {
                return {
                    ended: await expireLockedAttempt(attempt, transaction),
                };
            }

            validateAnswers(attempt, answers);

            const saved = await QuizAttemptRepository.update(
                attemptId,
                { answers: mergeAnswers(attempt.answers, answers) },
                transaction
            );

            return { saved };
        });

        if (outcome.ended) {
            throw attemptEndedError(outcome.ended);
        }

        return {
            attemptId: outcome.saved.id,
            status: outcome.saved.status,
            saved: true,
            savedAt: new Date().toISOString(),
            answeredCount: Object.keys(outcome.saved.answers).length,
        };
    },

    // Final submission. Score is calculated here, never by the client.
    // Submitting an already finished attempt is safe: nothing is changed and
    // the existing outcome is returned (alreadySubmitted: true).
    async submitAttempt(userId, attemptId, answers) {
        return sequelize.transaction(async (transaction) => {
            const attempt = await QuizAttemptRepository.findByIdForUpdate(
                attemptId,
                transaction
            );
            assertOwner(attempt, userId);

            if (attempt.status !== ATTEMPT_STATUS.IN_PROGRESS) {
                return submitAttemptDTO(attempt, { alreadySubmitted: true });
            }

            validateAnswers(attempt, answers);

            const now = new Date();
            const expiresAt = new Date(attempt.expiresAt);
            const expired = now.getTime() >= expiresAt.getTime();
            const withinGrace =
                now.getTime() < expiresAt.getTime() + SUBMIT_GRACE_MS;

            // Past the deadline (and grace window): only saved answers count
            const finalAnswers =
                expired && !withinGrace
                    ? attempt.answers || {}
                    : mergeAnswers(attempt.answers, answers);

            const updated = await QuizAttemptRepository.update(
                attemptId,
                {
                    answers: finalAnswers,
                    score: calculateScore(
                        attempt.questionsSnapshot,
                        finalAnswers
                    ),
                    submittedAt: expired ? expiresAt : now,
                    status: expired
                        ? ATTEMPT_STATUS.EXPIRED
                        : ATTEMPT_STATUS.SUBMITTED,
                },
                transaction
            );

            logger.info(
                {
                    attemptId,
                    userId,
                    score: updated.score,
                    totalMarks: updated.totalMarks,
                    status: updated.status,
                },
                "Quiz attempt submitted"
            );

            return submitAttemptDTO(updated);
        });
    },

    async getAttemptResult(userId, attemptId) {
        const existing = await QuizAttemptRepository.findById(attemptId);
        assertOwner(existing, userId);

        // An attempt whose time ran out is finalized before it is shown
        await finalizeIfExpired(attemptId);

        const attempt = await QuizAttemptRepository.findByIdWithQuiz(attemptId);

        if (attempt.status === ATTEMPT_STATUS.IN_PROGRESS) {
            throw new AppError(
                "You must submit the quiz before viewing the result",
                409,
                {
                    code: "ATTEMPT_IN_PROGRESS",
                    attemptId: attempt.id,
                    quizId: attempt.quizId,
                    status: attempt.status,
                }
            );
        }

        return attemptResultDTO(attempt);
    },

    async getMyAttempts(userId) {
        let attempts = await QuizAttemptRepository.findByStudentWithQuiz(
            userId
        );

        // Attempts abandoned past their deadline are finalized so history
        // and statistics never show them as still running.
        const now = new Date();
        const stale = attempts.filter(
            (attempt) =>
                attempt.status === ATTEMPT_STATUS.IN_PROGRESS &&
                hasDeadlinePassed(attempt, now)
        );

        if (stale.length > 0) {
            await Promise.all(
                stale.map((attempt) => finalizeIfExpired(attempt.id))
            );
            attempts = await QuizAttemptRepository.findByStudentWithQuiz(
                userId
            );
        }

        return attempts.map(attemptHistoryDTO);
    },
};

export default QuizAttemptService;
