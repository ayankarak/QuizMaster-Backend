import { QuizAttemptModel, QuizModel } from "../models/index.js";

const QuizAttemptRepository = {
    async create(attemptData, transaction = null) {
        return QuizAttemptModel.create(attemptData, { transaction });
    },

    async findById(id, transaction = null) {
        return QuizAttemptModel.findByPk(id, { transaction });
    },

    async findByStudentAndQuiz(userId, quizId, transaction = null) {
        return QuizAttemptModel.findOne({
            where: { userId, quizId },
            transaction,
        });
    },

    async findByStudent(userId) {
        return QuizAttemptModel.findAll({
            where: { userId },
            order: [["createdAt", "DESC"]],
        });
    },

    async findByQuiz(quizId) {
        return QuizAttemptModel.findAll({
            where: { quizId },
            order: [["createdAt", "DESC"]],
        });
    },

    async update(id, updateData, transaction = null) {
        const attempt = await QuizAttemptModel.findByPk(id, { transaction });

        if (!attempt) return null;

        await attempt.update(updateData, { transaction });
        return attempt;
    },

    async findByIdWithQuiz(id) {
        return QuizAttemptModel.findByPk(id, {
            include: [
                {
                    model: QuizModel,
                    as: "quiz",
                    attributes: ["id", "title", "passingMarks", "showAnswers",],
                },
            ],
        });
    },


    async findByStudentWithQuiz(userId) {
        return QuizAttemptModel.findAll({
            where: { userId },
            include: [
                {
                    model: QuizModel,
                    as: "quiz",
                    attributes: [ "id", "title", "category", "difficulty", ],
                },
            ],
            order: [["createdAt", "DESC"]],
        });
    },


};

export default QuizAttemptRepository;
