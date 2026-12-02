const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
  const authorization = req.get("authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ err: "Invalid token." });
  }

  try {
    req.user = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ err: "Invalid token." });
  }

  return next();
}

module.exports = verifyToken;
