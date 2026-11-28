import sequelize from "../config/database.js";

import QuizRepository from "../repositories/quiz.repository.js";
import QuestionRepository from "../repositories/question.repository.js";

import questionResponseDTO from "../dto/quiz/question-response.dto.js";

import AppError from "../utils/error/AppError.js";

const QuestionService = {
  // Update an existing question
  async updateQuestion(quizId, questionId, updateData) {
    const quiz = await QuizRepository.findById(quizId);

    if (!quiz) {
      throw new AppError("Quiz not found", 404);
    }

    const question = await QuestionRepository.findById(questionId);

    if (!question || question.quizId !== Number(quizId)) {
      throw new AppError("Question not found in this quiz", 404);
    }

    await QuestionRepository.update(questionId, updateData);

    const updatedQuestion =
      await QuestionRepository.findById(questionId);

    return questionResponseDTO(updatedQuestion, true);
  },

  // Delete an existing question
  async deleteQuestion(quizId, questionId) {
    const quiz = await QuizRepository.findById(quizId);

    if (!quiz) {
      throw new AppError("Quiz not found", 404);
    }

    const question = await QuestionRepository.findById(questionId);

    if (!question || question.quizId !== Number(quizId)) {
      throw new AppError("Question not found in this quiz", 404);
    }

    const questions = await QuestionRepository.findByQuizId(quizId);

    if (questions.length <= 1) {
      throw new AppError(
        "A quiz must contain at least one question",
        400
      );
    }

    await sequelize.transaction(async (transaction) => {
      await QuestionRepository.delete(questionId, transaction);

      // Re-number remaining questions
      const remainingQuestions =
        await QuestionRepository.findByQuizId(quizId);

      for (let index = 0; index < remainingQuestions.length; index++) {
        await QuestionRepository.update(
          remainingQuestions[index].id,
          { questionNumber: index + 1 },
          transaction
        );
      }

      // Check whether passing marks are still valid
      const totalMarks = remainingQuestions.reduce(
        (total, item) => total + item.marks,
        0
      );

      if (quiz.passingMarks > totalMarks) {
        throw new AppError(
          "Cannot delete this question because the quiz passing marks would exceed its total marks",
          400
        );
      }
    });

    return {
      id: questionId,
      message: "Question deleted successfully",
    };
  },
};

export default QuestionService;
