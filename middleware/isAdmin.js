const User = require("../models/User");

const adminOnly = async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user || user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
  next();
};

module.exports= adminOnly