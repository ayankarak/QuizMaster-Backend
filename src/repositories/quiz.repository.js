import { Op, literal } from "sequelize";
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

  // Question count as a SQL subquery, so quiz lists need no extra queries
  totalQuestionsAttribute: [
    literal(
      "(SELECT COUNT(*) FROM `questions` AS `q` WHERE `q`.`quizId` = `Quiz`.`id`)"
    ),
    "totalQuestions",
  ],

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
      attributes: { include: [QuizRepository.totalQuestionsAttribute] },
      where,
      order: [["createdAt", "DESC"]],
    });
  },

  // Find one published quiz (with its question count, without questions)
  async findPublishedById(id) {
    return await QuizModel.findOne({
      attributes: { include: [QuizRepository.totalQuestionsAttribute] },
      where: { id, status: "PUBLISHED" },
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
