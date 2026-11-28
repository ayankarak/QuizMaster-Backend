
export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("quizzes", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    title: {
      type: Sequelize.STRING(200),
      allowNull: false,
    },

    description: {
      type: Sequelize.TEXT,
      allowNull: true,
    },

    category: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },

    difficulty: {
      type: Sequelize.ENUM("EASY", "MEDIUM", "HARD"),
      allowNull: false,
    },

    duration: {
      type: Sequelize.INTEGER,
      allowNull: false,
      comment: "Quiz duration in minutes",
    },

    passingMarks: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },

    status: {
      type: Sequelize.ENUM("DRAFT", "PUBLISHED", "UNPUBLISHED"),
      allowNull: false,
      defaultValue: "DRAFT",
    },

    showAnswers: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    createdBy: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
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
}

export async function down(queryInterface) {
  await queryInterface.dropTable("quizzes");
}
