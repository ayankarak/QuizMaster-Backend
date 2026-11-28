export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("questions", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    quizId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "quizzes",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    questionText: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    options: {
      type: Sequelize.JSON,
      allowNull: false,
    },
    correctAnswer: {
      type: Sequelize.ENUM("A", "B", "C", "D"),
      allowNull: false,
    },
    explanation: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    questionNumber: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    marks: {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  });

  await queryInterface.addConstraint("questions", {
    fields: ["quizId", "questionNumber"],
    type: "unique",
    name: "unique_question_number_per_quiz",
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("questions");
}
