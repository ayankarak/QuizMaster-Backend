import bcrypt from "bcrypt";

export async function up(queryInterface, Sequelize) {
  const email = process.env.ADMIN_EMAIL;

  if (!email || !process.env.ADMIN_PASSWORD) {
    throw new Error("Admin credentials are missing from .env");
  }

  // Prevent duplicate admin creation
  const [existingAdmin] = await queryInterface.sequelize.query(
    "SELECT id FROM users WHERE email = :email LIMIT 1",
    {
      replacements: { email },
      type: Sequelize.QueryTypes.SELECT,
    }
  );

  if (existingAdmin) {
    console.log("Admin account already exists");
    return;
  }

  const hashedPassword = await bcrypt.hash(
    process.env.ADMIN_PASSWORD,
    12
  );

  const now = new Date();

  await queryInterface.bulkInsert("users", [
    {
      firstName: process.env.ADMIN_FIRST_NAME || "Quiz",
      lastName: process.env.ADMIN_LAST_NAME || "Administrator",
      email,
      password: hashedPassword,
      role: "ADMIN",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ]);
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete("users", {
    email: process.env.ADMIN_EMAIL,
    role: "ADMIN",
  });
}
