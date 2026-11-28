
const Quiz = (sequelize, DataTypes) => {
  return sequelize.define(
    "Quiz",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      title: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      category: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      difficulty: {
        type: DataTypes.ENUM("EASY", "MEDIUM", "HARD"),
        allowNull: false,
      },

      duration: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      passingMarks: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM("DRAFT", "PUBLISHED", "UNPUBLISHED"),
        allowNull: false,
        defaultValue: "DRAFT",
      },

      showAnswers: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
    },
    {
      tableName: "quizzes",
      timestamps: true,
      underscored: false,
    }
  );
};

export default Quiz;
