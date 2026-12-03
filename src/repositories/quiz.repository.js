import { Op } from "sequelize";
import { QuizModel } from "../models/index.js";

const QuizRepository = {
  // Create a new quiz
  async create(quizData, transaction = null) {
    return await QuizModel.create(quizData, { transaction });
  },

  // Find quiz by ID
  async findById(id, transaction = null) {
    return await QuizModel.findByPk(id, { transaction });
  },

  // Find quiz with its questions
  async findByIdWithQuestions(id) {
    return await QuizModel.findByPk(id, {
      include: [
        {
          association: "questions",
        },
      ],
      order: [
        [
          {
            model: QuizModel.associations.questions.target,
            as: "questions",
          },
          "questionNumber",
          "ASC",
        ],
      ],
    });
  },

  // Find all quizzes
  async findAll(options = {}) {
    return await QuizModel.findAll({
      ...options,
      order: [["createdAt", "DESC"]],
    });
  },

  // Find published quizzes with optional search and filters
  async findPublished({ search, category, difficulty } = {}) {
    const where = {
      status: "PUBLISHED",
    };

    if (category) {
      where.category = category;
    }

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { category: { [Op.like]: `%${search}%` } },
      ];
    }

    return await QuizModel.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });
  },

  // Find quizzes created by a particular admin
  async findByCreator(createdBy) {
    return await QuizModel.findAll({
      where: { createdBy },
      order: [["createdAt", "DESC"]],
    });
  },

  // Update quiz
  async update(id, updateData, transaction = null) {
    const quiz = await QuizModel.findByPk(id, { transaction });

    if (!quiz) return null;

    return await quiz.update(updateData, { transaction });
  },

  // Delete quiz
  async delete(id, transaction = null) {
    const quiz = await QuizModel.findByPk(id, { transaction });

    if (!quiz) return null;

    await quiz.destroy({ transaction });

    return quiz;
  },
};

export default QuizRepository;
