import { calculatePercentage } from "../../utils/helper/attempt-metrics.js";

const submitAttemptDTO = (attempt, { alreadySubmitted = false } = {}) => ({
    attemptId: attempt.id,
    quizId: attempt.quizId,
    status: attempt.status,
    score: attempt.score,
    totalMarks: attempt.totalMarks,
    percentage: calculatePercentage(attempt.score, attempt.totalMarks),
    submittedAt: attempt.submittedAt,
    alreadySubmitted,
});

export default submitAttemptDTO;
