
const attemptHistoryDTO = (attempt) => ({
    attemptId: attempt.id,
    quizId: attempt.quizId,
    quizTitle: attempt.quiz?.title ?? "Unknown Quiz",
    category: attempt.quiz?.category ?? null,
    difficulty: attempt.quiz?.difficulty ?? null,
    score: attempt.score,
    totalMarks: attempt.totalMarks,
    percentage:
        attempt.totalMarks > 0
            ? Number(
                  ((attempt.score / attempt.totalMarks) * 100).toFixed(2)
              )
            : 0,
    status: attempt.status,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
});

export default attemptHistoryDTO;
