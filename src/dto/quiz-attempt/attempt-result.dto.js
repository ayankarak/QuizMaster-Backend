import {
    calculateDurationMinutes,
    calculatePercentage,
    calculateTimeTakenSeconds,
    countAnswers,
    isPassed,
    resolvePassingMarks,
} from "../../utils/helper/attempt-metrics.js";

const attemptResultDTO = (attempt) => {
    const quiz = attempt.quiz;
    const questions = attempt.questionsSnapshot;
    const answers = attempt.answers || {};
    const { correct, incorrect, unanswered } = countAnswers(
        questions,
        answers
    );

    const result = {
        attemptId: attempt.id,
        quizId: attempt.quizId,
        quizTitle: quiz.title,
        category: quiz.category,
        difficulty: quiz.difficulty,
        status: attempt.status,
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        percentage: calculatePercentage(attempt.score, attempt.totalMarks),
        passingMarks: resolvePassingMarks(attempt),
        passed: isPassed(attempt),
        totalQuestions: questions.length,
        correctAnswers: correct,
        incorrectAnswers: incorrect,
        unanswered,
        durationMinutes: calculateDurationMinutes(questions.length),
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,
        timeTakenSeconds: calculateTimeTakenSeconds(attempt),
        showAnswers: quiz.showAnswers,
    };

    // Reveal answers and explanations only when the admin allows it.
    // (Only reachable once the attempt is finished.)
    if (quiz.showAnswers) {
        result.questions = questions.map((question) => {
            const selected = answers[String(question.questionId)] ?? null;

            return {
                questionId: question.questionId,
                questionNumber: question.questionNumber,
                questionText: question.questionText,
                options: question.options,
                selectedAnswer: selected,
                correctAnswer: question.correctAnswer,
                explanation: question.explanation ?? null,
                marks: question.marks,
                earnedMarks:
                    selected === question.correctAnswer ? question.marks : 0,
            };
        });
    }

    return result;
};

export default attemptResultDTO;
