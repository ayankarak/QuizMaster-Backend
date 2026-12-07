export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("quiz_attempts", "passingMarks", {
    type: Sequelize.INTEGER,
    allowNull: true,
    after: "totalMarks",
  });

  // Existing attempts keep the passing marks the quiz has today
  await queryInterface.sequelize.query(`
    UPDATE quiz_attempts
    INNER JOIN quizzes ON quizzes.id = quiz_attempts.quizId
    SET quiz_attempts.passingMarks = quizzes.passingMarks
    WHERE quiz_attempts.passingMarks IS NULL
  `);
}

export async function down(queryInterface) {
  await queryInterface.removeColumn("quiz_attempts", "passingMarks");
}
