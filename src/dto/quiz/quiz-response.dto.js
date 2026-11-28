const quizResponseDTO = (quiz) => ({
  id: quiz.id,
  title: quiz.title,
  description: quiz.description,
  category: quiz.category,
  difficulty: quiz.difficulty,
  duration: quiz.duration,
  passingMarks: quiz.passingMarks,
  status: quiz.status,
  showAnswers: quiz.showAnswers,
  createdBy: quiz.createdBy,
  createdAt: quiz.createdAt,
  updatedAt: quiz.updatedAt,
});

export default quizResponseDTO;