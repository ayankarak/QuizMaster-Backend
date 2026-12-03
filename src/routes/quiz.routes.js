
import { Router } from "express";

import QuizController from "../controllers/quiz.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import updateQuizSchema from "../validators/quiz/update-quiz.validator.js";
import generateQuizSchema from "../validators/quiz/generate-quiz.validator.js";
import saveGeneratedQuizSchema from "../validators/quiz/save-generated-quiz.validator.js";

const router = Router();

// All quiz routes require authentication
router.use(authMiddleware);
// Get published quizzes
router.get( "/published", authorizeRoles("STUDENT"), QuizController.getPublishedQuizzes );

// Get one published quiz
router.get( "/published/:quizId", authorizeRoles("STUDENT"), QuizController.getPublishedQuizById );


// Create a quiz
router.post( "/", authorizeRoles("ADMIN"), validate(saveGeneratedQuizSchema), QuizController.createQuiz );

// Generate quiz using AI
router.post( "/generate", authorizeRoles("ADMIN"), validate(generateQuizSchema), QuizController.generateQuiz );

// Get quizzes created by the logged-in admin
router.get( "/my-quizzes", authorizeRoles("ADMIN"), QuizController.getMyQuizzes );

// Get a specific quiz
router.get( "/:quizId", authorizeRoles("ADMIN"), QuizController.getQuizById );

// Update quiz details
router.patch( "/:quizId", authorizeRoles("ADMIN"), validate(updateQuizSchema), QuizController.updateQuiz );

// Delete quiz
router.delete( "/:quizId", authorizeRoles("ADMIN"), QuizController.deleteQuiz );

export default router;
