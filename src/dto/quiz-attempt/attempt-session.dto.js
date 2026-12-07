import attemptQuestionDTO from "./attempt-question.dto.js";
import {
    ATTEMPT_STATUS,
    calculateDurationMinutes,
} from "../../utils/helper/attempt-metrics.js";

// The single response shape for both "start" and "resume".
//
// - status === "IN_PROGRESS": the student can keep working, so the full
//   session (questions, saved answers, deadline) is included.
// - status === "SUBMITTED" | "EXPIRED": the attempt is finished. Only the
//   identifiers and status are returned so the client opens the result page.
//
// correctAnswer and explanation are never part of this response.
const attemptSessionDTO = (attempt, { title, created = false } = {}) => {
    const session = {
        attemptId: attempt.id,
        quizId: attempt.quizId,
        status: attempt.status,
        created,
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        submittedAt: attempt.submittedAt ?? null,
        serverTime: new Date().toISOString(),
    };

    if (attempt.status !== ATTEMPT_STATUS.IN_PROGRESS) {
        return session;
    }

    const questions = attempt.questionsSnapshot.map(attemptQuestionDTO);

    return {
        ...session,
        title,
        durationMinutes: calculateDurationMinutes(questions.length),
        totalMarks: attempt.totalMarks,
        answers: attempt.answers || {},
        questions,
    };
};

export default attemptSessionDTO;
