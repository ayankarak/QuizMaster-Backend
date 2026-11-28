import QuestionService from "../services/question.service.js";
import asyncHandler from "../utils/helper/asyncHandler.js";

const QuestionController = {
  // Update a question
  updateQuestion: asyncHandler(async (req, res) => {
    const question = await QuestionService.updateQuestion(
      req.params.quizId,
      req.params.questionId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Question updated successfully",
      data: question,
    });
  }),

  // Delete a question
  deleteQuestion: asyncHandler(async (req, res) => {
    const result = await QuestionService.deleteQuestion(
      req.params.quizId,
      req.params.questionId
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  }),
};

export default QuestionController;
