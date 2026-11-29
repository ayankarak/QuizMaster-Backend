import { Router } from "express";

import QuizController from "../controllers/quiz.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import createQuizSchema from "../validators/quiz/create-quiz.validator.js";
import updateQuizSchema from "../validators/quiz/update-quiz.validator.js";

import generateQuizSchema from "../validators/quiz/generate-quiz.validator.js";
import saveGeneratedQuizSchema from "../validators/quiz/save-generated-quiz.validator.js";

const router = Router();

// All routes below require an authenticated ADMIN
router.use(authMiddleware);
router.use(authorizeRoles("ADMIN"));

// Create a quiz
router.post( "/", validate(saveGeneratedQuizSchema), QuizController.createQuiz );

router.post( "/generate", validate(generateQuizSchema), QuizController.generateQuiz );

// Get all quizzes created by the logged-in admin
router.get( "/my-quizzes", QuizController.getMyQuizzes );

// Get a specific quiz
router.get( "/:quizId", QuizController.getQuizById );

// Update quiz details
router.patch( "/:quizId", validate(updateQuizSchema), QuizController.updateQuiz );

// Delete a quiz
router.delete( "/:quizId", QuizController.deleteQuiz );

export default router;
