import { QuestionModel } from "../models/index.js";

const QuestionRepository = {
  // Create one question
  async create(questionData, transaction = null) {
    return await QuestionModel.create(questionData, { transaction });
  },

  // Create multiple questions together
  async bulkCreate(questions, transaction = null) {
    return await QuestionModel.bulkCreate(questions, { transaction });
  },

  // Find question by ID
  async findById(id) {
    return await QuestionModel.findByPk(id);
  },

  // Find all questions of a quiz
  async findByQuizId(quizId, transaction = null) {
    return await QuestionModel.findAll({
      where: { quizId },
      order: [["questionNumber", "ASC"]],
      transaction,
    });
  },


  // Update question
  async update(id, updateData, transaction = null) {
    const question = await QuestionModel.findByPk(id, { transaction });

    if (!question) return null;

    return await question.update(updateData, { transaction });
  },

  // Delete one question
  async delete(id, transaction = null) {
    const question = await QuestionModel.findByPk(id, { transaction });

    if (!question) return null;

    await question.destroy({ transaction });

    return question;
  },

  // Delete all questions belonging to a quiz
  async deleteByQuizId(quizId, transaction = null) {
    return await QuestionModel.destroy({
      where: { quizId },
      transaction,
    });
  },
};

export default QuestionRepository;