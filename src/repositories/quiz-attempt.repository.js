import { QuizAttemptModel, QuizModel } from "../models/index.js";

const QuizAttemptRepository = {
    async create(attemptData, transaction = null) {
        return QuizAttemptModel.create(attemptData, { transaction });
    },

    async findById(id, transaction = null) {
        return QuizAttemptModel.findByPk(id, { transaction });
    },

    // Locks the row until the transaction ends, so two requests cannot
    // save, submit or expire the same attempt at the same time.
    async findByIdForUpdate(id, transaction) {
        return QuizAttemptModel.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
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
                    attributes: [
                        "id",
                        "title",
                        "category",
                        "difficulty",
                        "passingMarks",
                        "showAnswers",
                    ],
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
                    attributes: [
                        "id",
                        "title",
                        "category",
                        "difficulty",
                        "passingMarks",
                    ],
                },
            ],
            order: [["createdAt", "DESC"]],
        });
    },
};

export default QuizAttemptRepository;
