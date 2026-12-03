import AdminService from "../services/admin.service.js";

class AdminController {
  async getDashboard(req, res, next) {
    try {
      const dashboard = await AdminService.getDashboardStats();

      return res.status(200).json({
        success: true,
        message: "Admin dashboard data fetched successfully",
        data: dashboard,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AdminController();