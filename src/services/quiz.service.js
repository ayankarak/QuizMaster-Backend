import sequelize from "../config/database.js";

import QuizRepository from "../repositories/quiz.repository.js";
import QuestionRepository from "../repositories/question.repository.js";

import quizResponseDTO from "../dto/quiz/quiz-response.dto.js";
import quizDetailsDTO from "../dto/quiz/quiz-details.dto.js";

import AppError from "../utils/error/AppError.js";
import logger from "../config/logger.js";

const QuizService = {
    // Create a quiz along with its AI-generated questions
    async createQuiz(quizData, questions, adminId) {
        if (!Array.isArray(questions) || questions.length === 0) {
            throw new AppError("A quiz must contain at least one question", 400);
        }

        const totalMarks = questions.reduce(
            (total, question) => total + (question.marks ?? 1),
            0
        );

        if (quizData.passingMarks > totalMarks) {
            throw new AppError(
                "Passing marks cannot exceed total quiz marks",
                400
            );
        }

        const result = await sequelize.transaction(async (transaction) => {
            const quiz = await QuizRepository.create(
                {
                    ...quizData,
                    createdBy: adminId,
                    status: "DRAFT",
                },
                transaction
            );

            const formattedQuestions = questions.map((question, index) => ({
                ...question,
                quizId: quiz.id,
                questionNumber: index + 1,
                marks: question.marks ?? 1,
            }));

            await QuestionRepository.bulkCreate(
                formattedQuestions,
                transaction
            );

            return quiz.id;
        });

        const createdQuiz = await QuizRepository.findByIdWithQuestions(result);

        logger.info(
            {
                quizId: createdQuiz.id,
                adminId,
                totalQuestions: createdQuiz.questions.length,
            },
            "Quiz created successfully"
        );
        return quizDetailsDTO(createdQuiz, true);
    },

    // Get all quizzes created by the logged-in admin
    async getMyQuizzes(adminId) {
        const quizzes = await QuizRepository.findByCreator(adminId);

        return quizzes.map((quiz) => quizResponseDTO(quiz));
    },

    // Get one quiz with all its questions
    async getQuizById(quizId) {
        const quiz = await QuizRepository.findByIdWithQuestions(quizId);

        if (!quiz) {
            throw new AppError("Quiz not found", 404);
        }

        return quizDetailsDTO(quiz, true);
    },

    // Update quiz information
    async updateQuiz(quizId, updateData) {
        const quiz = await QuizRepository.findByIdWithQuestions(quizId);

        if (!quiz) {
            throw new AppError("Quiz not found", 404);
        }

        // Check publishing requirements
        if (updateData.status === "PUBLISHED") {
            const totalMarks = (quiz.questions || []).reduce(
                (total, question) => total + question.marks,
                0
            );

            if (totalMarks === 0) {
                throw new AppError(
                    "Add questions before publishing the quiz",
                    400
                );
            }

            const passingMarks =
                updateData.passingMarks ?? quiz.passingMarks;

            if (passingMarks > totalMarks) {
                throw new AppError(
                    "Passing marks cannot exceed total quiz marks",
                    400
                );
            }
        }

        await QuizRepository.update(quizId, updateData);

        const updatedQuiz = await QuizRepository.findByIdWithQuestions(
            quizId
        );

        return quizDetailsDTO(updatedQuiz, true);
    },

    // Delete a quiz
    async deleteQuiz(quizId) {
        const quiz = await QuizRepository.findById(quizId);

        if (!quiz) {
            throw new AppError("Quiz not found", 404);
        }

        await QuizRepository.delete(quizId);

        return {
            id: quizId,
            message: "Quiz deleted successfully",
        };
    },
};

export default QuizService;
