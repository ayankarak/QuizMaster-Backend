import { UserModel, QuizModel } from "../models/index.js";

class AdminService {
  async getDashboardStats() {
    const [
      totalStudents,
      totalQuizzes,
      publishedQuizzes,
    ] = await Promise.all([
      UserModel.count({
        where: { role: "STUDENT" },
      }),

      QuizModel.count(),

      QuizModel.count({
        where: { status: "PUBLISHED" },
      }),
    ]);

    return {
      totalStudents,
      totalQuizzes,
      publishedQuizzes,

      // These will be implemented with the QuizAttempt model.
      totalAttempts: null,
      averageScore: null,
      weeklyAttempts: [],
      recentActivity: [],
    };
  }
}

export default new AdminService();