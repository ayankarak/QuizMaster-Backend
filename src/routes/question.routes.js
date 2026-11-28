import { Router } from "express";

import QuestionController from "../controllers/question.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import updateQuestionSchema from "../validators/quiz/update-question.validator.js";

const router = Router();

router.use(authMiddleware);
router.use(authorizeRoles("ADMIN"));

// Update a question
router.patch( "/:quizId/:questionId", validate(updateQuestionSchema), QuestionController.updateQuestion );

// Delete a question
router.delete( "/:quizId/:questionId", QuestionController.deleteQuestion );

export default router;
