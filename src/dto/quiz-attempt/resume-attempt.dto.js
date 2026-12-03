import attemptQuestionDTO from "./attempt-question.dto.js";

const resumeAttemptDTO = (attempt) => ({
    attemptId: attempt.id,
    quizId: attempt.quizId,
    startedAt: attempt.startedAt,
    expiresAt: attempt.expiresAt,
    totalMarks: attempt.totalMarks,
    answers: attempt.answers || {},
    questions: attempt.questionsSnapshot.map(attemptQuestionDTO),
});

export default resumeAttemptDTO;
