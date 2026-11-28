import quizResponseDTO from "./quiz-response.dto.js";
import questionResponseDTO from "./question-response.dto.js";

const quizDetailsDTO = (quiz, includeAnswers = false) => {
  return {
    ...quizResponseDTO(quiz),
    questions: (quiz.questions || []).map((question) =>
      questionResponseDTO(question, includeAnswers)
    ),
    totalQuestions: quiz.questions?.length || 0,
  };
};

export default quizDetailsDTO;