const User = require("../models/User");

// admins manage events, so they cannot act as regular users
const usersOnly = async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user || user.role === "admin") {
    return res
      .status(403)
      .json({ message: "Admins cannot do this action" });
  }

  return next();
};

module.exports = usersOnly;
