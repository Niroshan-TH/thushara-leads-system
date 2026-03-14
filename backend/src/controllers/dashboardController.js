const Dashboard = require("../models/Dashboard");

async function getDashboard(_req, res, next) {
  try {
    const data = await Dashboard.get();
    return res.json({ dashboard: data });
  } catch (e) {
    return next(e);
  }
}

module.exports = { getDashboard };

