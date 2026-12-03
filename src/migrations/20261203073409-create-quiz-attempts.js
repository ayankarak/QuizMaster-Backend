export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("quiz_attempts", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    userId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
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

    answers: {
      type: Sequelize.JSON,
      allowNull: false,
    },

    questionsSnapshot: {
      type: Sequelize.JSON,
      allowNull: false,
    },

    startedAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },

    expiresAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },

    submittedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },

    score: {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    totalMarks: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },

    status: {
      type: Sequelize.ENUM(
        "IN_PROGRESS",
        "SUBMITTED",
        "EXPIRED"
      ),
      allowNull: false,
      defaultValue: "IN_PROGRESS",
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

  await queryInterface.addConstraint("quiz_attempts", {
    fields: ["userId", "quizId"],
    type: "unique",
    name: "unique_student_attempt_per_quiz",
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("quiz_attempts");
}
