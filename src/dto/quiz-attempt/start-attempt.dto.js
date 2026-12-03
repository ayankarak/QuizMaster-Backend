import attemptQuestionDTO from "./attempt-question.dto.js";

const startAttemptDTO = (attempt, quiz) => ({
    attemptId: attempt.id,
    quizId: quiz.id,
    title: quiz.title,
    duration: quiz.duration,
    startedAt: attempt.startedAt,
    expiresAt: attempt.expiresAt,
    totalMarks: attempt.totalMarks,
    questions: attempt.questionsSnapshot.map(attemptQuestionDTO),
});

export default startAttemptDTO;
