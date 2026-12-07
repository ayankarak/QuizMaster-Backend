import { Router } from "express";

import QuizAttemptController from "../controllers/quiz-attempt.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import validateParams from "../middlewares/validate-params.middleware.js";

import { startAttemptSchema } from "../validators/quiz-attempt/start-attempt.validator.js";

import {
    submitAttemptParamsSchema,
    submitAttemptSchema,
} from "../validators/quiz-attempt/submit-attempt.validator.js";

const router = Router();

router.use(authMiddleware);
router.use(authorizeRoles("STUDENT"));

// Student attempt history
router.get("/my-attempts", QuizAttemptController.getMyAttempts);

// Start attempt (or resume / report the existing one)
router.post(
    "/quizzes/:quizId/start",
    validateParams(startAttemptSchema),
    QuizAttemptController.startAttempt
);

// Does the student already have an attempt for this quiz?
router.get(
    "/quizzes/:quizId/status",
    validateParams(startAttemptSchema),
    QuizAttemptController.getQuizAttemptStatus
);

// Save answers
router.patch(
    "/:attemptId/answers",
    validateParams(submitAttemptParamsSchema),
    validate(submitAttemptSchema),
    QuizAttemptController.saveAnswers
);

// Resume attempt
router.get(
    "/:attemptId/resume",
    validateParams(submitAttemptParamsSchema),
    QuizAttemptController.resumeAttempt
);

// Submit attempt
router.post(
    "/:attemptId/submit",
    validateParams(submitAttemptParamsSchema),
    validate(submitAttemptSchema),
    QuizAttemptController.submitAttempt
);

// Get result
router.get(
    "/:attemptId/result",
    validateParams(submitAttemptParamsSchema),
    QuizAttemptController.getAttemptResult
);

export default router;
