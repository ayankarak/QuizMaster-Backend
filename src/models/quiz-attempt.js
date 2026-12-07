const QuizAttempt = (sequelize, DataTypes) => {
  return sequelize.define(
    "QuizAttempt",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },

      quizId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "quizzes",
          key: "id",
        },
      },

      // Student answers, for example: { "1": "A", "2": "C" }
      answers: {
        type: DataTypes.JSON,
        allowNull: false,
      },

      // Private snapshot used for reliable scoring
      questionsSnapshot: {
        type: DataTypes.JSON,
        allowNull: false,
      },

      startedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      submittedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      score: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      totalMarks: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      // Passing marks that applied when the attempt started, so later quiz
      // edits never change an existing result. Null only for rows created
      // before this column existed (they fall back to the quiz's value).
      passingMarks: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM(
          "IN_PROGRESS",
          "SUBMITTED",
          "EXPIRED"
        ),
        allowNull: false,
        defaultValue: "IN_PROGRESS",
      },
    },
    {
      tableName: "quiz_attempts",
      timestamps: true,
      underscored: false,
      indexes: [
        {
          unique: true,
          fields: ["userId", "quizId"],
          name: "unique_student_attempt_per_quiz",
        },
      ],
    }
  );
};

export default QuizAttempt;
