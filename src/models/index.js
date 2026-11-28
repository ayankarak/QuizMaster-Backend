import { DataTypes } from "sequelize";

import sequelize from "../config/database.js";

import User from "./user.js";
import Quiz from "./quiz.js";
import Question from "./question.js";

const UserModel = User(sequelize, DataTypes);
const QuizModel = Quiz(sequelize, DataTypes);
const QuestionModel = Question(sequelize, DataTypes);

// User - Quiz relationship
UserModel.hasMany(QuizModel, {
  foreignKey: "createdBy",
  as: "createdQuizzes",
});

QuizModel.belongsTo(UserModel, {
  foreignKey: "createdBy",
  as: "creator",
});

// Quiz - Question relationship
QuizModel.hasMany(QuestionModel, {
  foreignKey: "quizId",
  as: "questions",
  onDelete: "CASCADE",
});

QuestionModel.belongsTo(QuizModel, {
  foreignKey: "quizId",
  as: "quiz",
});

const db = { sequelize,
  User: UserModel,
  Quiz: QuizModel,
  Question: QuestionModel,
};

export { sequelize, UserModel, QuizModel, QuestionModel, };

export default db;