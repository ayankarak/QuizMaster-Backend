import QuizService from "../services/quiz.service.js";
import asyncHandler from "../utils/helper/asyncHandler.js";

const QuizController = {
  // Create a quiz with generated questions
  createQuiz: asyncHandler(async (req, res) => {
    const { questions, ...quizData } = req.body;

    const quiz = await QuizService.createQuiz(
      quizData,
      questions,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: "Quiz created successfully",
      data: quiz,
    });
  }),

  generateQuiz: asyncHandler(async (req, res) => {
    const preview = await QuizService.generateQuiz(req.body);

    res.status(200).json({
      success: true,
      message: "Questions generated successfully",
      data: preview,
    });
  }),


  // Get published quizzes for students
  getPublishedQuizzes: asyncHandler(async (req, res) => {
    const { search, category, difficulty } = req.query;

    const quizzes = await QuizService.getPublishedQuizzes({
      search,
      category,
      difficulty,
    });

    res.status(200).json({
      success: true,
      data: quizzes,
    });
  }),

  // Get one published quiz without its answers
  getPublishedQuizById: asyncHandler(async (req, res) => {
    const quiz = await QuizService.getPublishedQuizById(
      req.params.quizId
    );

    res.status(200).json({
      success: true,
      data: quiz,
    });
  }),


  // Get all quizzes created by the logged-in admin
  getMyQuizzes: asyncHandler(async (req, res) => {
    const quizzes = await QuizService.getMyQuizzes(req.user.id);

    res.status(200).json({
      success: true,
      data: quizzes,
    });
  }),

  // Get a single quiz with questions
  getQuizById: asyncHandler(async (req, res) => {
    const quiz = await QuizService.getQuizById(req.params.quizId);

    res.status(200).json({
      success: true,
      data: quiz,
    });
  }),

  // Update quiz details
  updateQuiz: asyncHandler(async (req, res) => {
    const quiz = await QuizService.updateQuiz(
      req.params.quizId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Quiz updated successfully",
      data: quiz,
    });
  }),

  // Delete a quiz
  deleteQuiz: asyncHandler(async (req, res) => {
    const result = await QuizService.deleteQuiz(req.params.quizId);

    res.status(200).json({
      success: true,
      ...result,
    });
  }),
};

export default QuizController;
