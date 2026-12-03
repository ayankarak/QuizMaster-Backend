const submitAttemptDTO = (attempt) => ({
    attemptId: attempt.id,
    score: attempt.score,
    totalMarks: attempt.totalMarks,
    percentage:
        attempt.totalMarks > 0
            ? Number( ((attempt.score / attempt.totalMarks) * 100).toFixed(2) )
            : 0,
    status: attempt.status,
    submittedAt: attempt.submittedAt,
});

export default submitAttemptDTO;
