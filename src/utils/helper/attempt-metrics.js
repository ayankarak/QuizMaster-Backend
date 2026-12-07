// Shared attempt rules and calculations, so services and DTOs never
// duplicate (or disagree about) scoring, pass/fail and timing logic.

export const ATTEMPT_STATUS = {
    IN_PROGRESS: "IN_PROGRESS",
    SUBMITTED: "SUBMITTED",
    EXPIRED: "EXPIRED",
};

// Business rule: duration = total questions x 4 minutes
export const MINUTES_PER_QUESTION = 4;

export const calculateDurationMinutes = (totalQuestions) =>
    totalQuestions * MINUTES_PER_QUESTION;

export const calculatePercentage = (score, totalMarks) =>
    totalMarks > 0
        ? Number(((score / totalMarks) * 100).toFixed(2))
        : 0;

// Score is always calculated from the private question snapshot
export const calculateScore = (questions, answers = {}) =>
    questions.reduce(
        (total, question) =>
            answers?.[String(question.questionId)] === question.correctAnswer
                ? total + question.marks
                : total,
        0
    );

export const countAnswers = (questions, answers = {}) => {
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;

    for (const question of questions) {
        const selected = answers?.[String(question.questionId)];

        if (selected === undefined || selected === null) {
            unanswered += 1;
        } else if (selected === question.correctAnswer) {
            correct += 1;
        } else {
            incorrect += 1;
        }
    }

    return { correct, incorrect, unanswered };
};

// The passing marks stored on the attempt are the ones that applied when the
// attempt started. Older rows (before that column existed) fall back to the quiz.
export const resolvePassingMarks = (attempt) =>
    attempt.passingMarks ?? attempt.quiz?.passingMarks ?? null;

export const isPassed = (attempt) => {
    if (attempt.status === ATTEMPT_STATUS.IN_PROGRESS) return null;

    const passingMarks = resolvePassingMarks(attempt);
    return passingMarks === null ? null : attempt.score >= passingMarks;
};

// Time taken can never exceed the allowed time, even if the attempt was
// finalized long after the deadline.
export const calculateTimeTakenSeconds = (attempt) => {
    if (!attempt.submittedAt) return null;

    const end = Math.min(
        new Date(attempt.submittedAt).getTime(),
        new Date(attempt.expiresAt).getTime()
    );
    const seconds = Math.round(
        (end - new Date(attempt.startedAt).getTime()) / 1000
    );

    return Math.max(0, seconds);
};
