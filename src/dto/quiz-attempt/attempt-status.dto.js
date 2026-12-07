// Lightweight "has this student attempted this quiz?" answer used by the
// quiz details page and dashboard to choose Start / Resume / View Result.
const attemptStatusDTO = (attempt, quizId) => ({
    quizId: attempt?.quizId ?? quizId,
    attemptId: attempt?.id ?? null,
    status: attempt?.status ?? "NOT_STARTED",
    expiresAt: attempt?.expiresAt ?? null,
    serverTime: new Date().toISOString(),
});

export default attemptStatusDTO;
