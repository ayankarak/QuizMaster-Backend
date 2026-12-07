
import sequelize from "../config/database.js";

import QuizRepository from "../repositories/quiz.repository.js";
import QuestionRepository from "../repositories/question.repository.js";

import quizResponseDTO from "../dto/quiz/quiz-response.dto.js";
import quizDetailsDTO from "../dto/quiz/quiz-details.dto.js";
import publishedQuizDTO from "../dto/quiz/published-quiz.dto.js";

import AppError from "../utils/error/AppError.js";
import logger from "../config/logger.js";

import GeminiService from "./gemini.service.js";

const QuizService = {
    // Create a quiz along with its AI-generated questions
    async createQuiz(quizData, questions, adminId) {
        if (!Array.isArray(questions) || questions.length === 0) {
            throw new AppError(
                "A quiz must contain at least one question",
                400
            );
        }

        // Every question carries exactly 1 mark
        const totalMarks = questions.length;

        if (quizData.passingMarks > totalMarks) {
            throw new AppError(
                "Passing marks cannot exceed total quiz marks",
                400
            );
        }

        // Save quiz and questions atomically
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
                questionText: question.questionText,
                options: question.options,
                correctAnswer: question.correctAnswer,
                explanation: question.explanation,
                quizId: quiz.id,
                questionNumber: index + 1,
                marks: 1,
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

    // Generate questions using Gemini AI
    async generateQuiz(generationData) {
        const questions = await GeminiService.generateQuestions(
            generationData
        );

        return {
            topic: generationData.topic,
            category: generationData.category,
            difficulty: generationData.difficulty,
            questionCount: generationData.questionCount,
            questions,
        };
    },


    // Get all published quizzes for students
    async getPublishedQuizzes(filters = {}) {
        const quizzes = await QuizRepository.findPublished(filters);

        return quizzes.map((quiz) => publishedQuizDTO(quiz));
    },

    // Get one published quiz for the student's quiz details page.
    // Questions are deliberately not included: students only see them once
    // their own timed attempt has started.
    async getPublishedQuizById(quizId) {
        const quiz = await QuizRepository.findPublishedById(quizId);

        if (!quiz) {
            throw new AppError("Published quiz not found", 404);
        }

        return publishedQuizDTO(quiz);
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

        // Calculate total marks
        const totalMarks = (quiz.questions || []).reduce(
            (total, question) => total + question.marks,
            0
        );

        // Validate passing marks whenever the quiz is or will be published
        const willBePublished =
            updateData.status === "PUBLISHED" ||
            (!updateData.status && quiz.status === "PUBLISHED");

        const passingMarks = updateData.passingMarks ?? quiz.passingMarks;

        if (willBePublished) {
            if (totalMarks === 0) {
                throw new AppError(
                    "Add questions before publishing the quiz",
                    400
                );
            }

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

        logger.info(
            { quizId },
            "Quiz deleted successfully"
        );

        return {
            id: quizId,
            message: "Quiz deleted successfully",
        };
    },
};

export default QuizService;
