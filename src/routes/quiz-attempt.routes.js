import { Router } from "express";

import QuizAttemptController from "../controllers/quiz-attempt.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import { startAttemptSchema } from "../validators/quiz-attempt/start-attempt.validator.js";
import { submitAttemptSchema } from "../validators/quiz-attempt/submit-attempt.validator.js";

const router = Router();

// All attempt routes require authentication
router.use(authMiddleware);

// Only students can start and submit quiz attempts
router.use(authorizeRoles("STUDENT"));

router.post( "/quizzes/:quizId/start", validate(startAttemptSchema), QuizAttemptController.startAttempt );

router.post( "/:attemptId/submit", validate(submitAttemptSchema), QuizAttemptController.submitAttempt );

router.get( "/:attemptId/result", validate(submitAttemptSchema.pick({ params: true })), QuizAttemptController.getAttemptResult );

router.get( "/my-attempts", QuizAttemptController.getMyAttempts );

router.patch( "/:attemptId/answers", validate(submitAttemptSchema), QuizAttemptController.saveAnswers );

router.get( "/:attemptId/resume", validate(submitAttemptSchema.pick({ params: true })), QuizAttemptController.resumeAttempt );

export default router;
