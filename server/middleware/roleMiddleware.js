const requireRole = (role) => (req, res, next) => {

  console.log("Expected Role:", role);
  console.log("User Role:", req.user?.role);

  if (!req.user || req.user.role !== role) {
    return res.status(403).json({ message: "Forbidden" });
  }

  next();
};

module.exports = { requireRole };