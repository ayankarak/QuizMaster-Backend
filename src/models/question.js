const Question = (sequelize, DataTypes) => {
  return sequelize.define(
    "Question",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      quizId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "quizzes",
          key: "id",
        },
      },
      questionText: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      options: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      correctAnswer: {
        type: DataTypes.ENUM("A", "B", "C", "D"),
        allowNull: false,
      },
      explanation: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      questionNumber: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      marks: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
    },
    {
      tableName: "questions",
      timestamps: true,
      underscored: false,
      indexes: [
        {
          unique: true,
          fields: ["quizId", "questionNumber"],
        },
      ],
    }
  );
};

export default Question;