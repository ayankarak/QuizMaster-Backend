const questionResponseDTO = (question, includeAnswer = false) => {
  const response = {
    id: question.id,
    quizId: question.quizId,
    questionText: question.questionText,
    options: question.options,
    questionNumber: question.questionNumber,
    marks: question.marks,
  };

  if (includeAnswer) {
    response.correctAnswer = question.correctAnswer;
    response.explanation = question.explanation;
  }

  return response;
};

export default questionResponseDTO;