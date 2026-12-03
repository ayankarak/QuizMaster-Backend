const attemptQuestionDTO = (question) => ({
    questionId: question.questionId,
    questionText: question.questionText,
    options: question.options,
    questionNumber: question.questionNumber,
    marks: question.marks,
});

export default attemptQuestionDTO;
