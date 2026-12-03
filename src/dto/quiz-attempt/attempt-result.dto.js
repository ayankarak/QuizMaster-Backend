
const attemptResultDTO = (attempt) => {
    const quiz = attempt.quiz;

    const percentage =
        attempt.totalMarks > 0
            ? Number(
                  ((attempt.score / attempt.totalMarks) * 100).toFixed(2)
              )
            : 0;

    const result = {
        attemptId: attempt.id,
        quizId: quiz.id,
        quizTitle: quiz.title,
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        percentage,
        passingMarks: quiz.passingMarks,
        passed: attempt.score >= quiz.passingMarks,
        status: attempt.status,
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,
        showAnswers: quiz.showAnswers,
    };

    // Reveal answers and explanations only when admin allows it.
    if (quiz.showAnswers) {
        result.questions = attempt.questionsSnapshot.map((question) => ({
            questionId: question.questionId,
            questionText: question.questionText,
            options: question.options,
            selectedAnswer:
                attempt.answers[String(question.questionId)] ?? null,
            correctAnswer: question.correctAnswer,
            explanation: question.explanation,
            marks: question.marks,
            earnedMarks:
                attempt.answers[String(question.questionId)] ===
                question.correctAnswer
                    ? question.marks
                    : 0,
        }));
    }

    return result;
};

export default attemptResultDTO;
