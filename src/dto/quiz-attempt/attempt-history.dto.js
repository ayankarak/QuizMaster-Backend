import {
    calculatePercentage,
    calculateTimeTakenSeconds,
    isPassed,
    resolvePassingMarks,
} from "../../utils/helper/attempt-metrics.js";

const attemptHistoryDTO = (attempt) => ({
    attemptId: attempt.id,
    quizId: attempt.quizId,
    quizTitle: attempt.quiz?.title ?? "Unknown Quiz",
    category: attempt.quiz?.category ?? null,
    difficulty: attempt.quiz?.difficulty ?? null,
    score: attempt.score,
    totalMarks: attempt.totalMarks,
    percentage: calculatePercentage(attempt.score, attempt.totalMarks),
    passingMarks: resolvePassingMarks(attempt),
    // null while the attempt is still in progress
    passed: isPassed(attempt),
    status: attempt.status,
    startedAt: attempt.startedAt,
    expiresAt: attempt.expiresAt,
    submittedAt: attempt.submittedAt,
    timeTakenSeconds: calculateTimeTakenSeconds(attempt),
});

export default attemptHistoryDTO;
