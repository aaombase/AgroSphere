const jwt = require("jsonwebtoken");
const Farmer = require("../models/Farmer");
const { sendError } = require("../utils/response");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return sendError(res, 401, "Not authorized, no token provided");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const farmer = await Farmer.findById(decoded.id).select("-password");

    if (!farmer) {
      return sendError(res, 401, "Farmer associated with token no longer exists");
    }

    req.farmer = farmer;
    next();
  } catch (error) {
    return sendError(res, 401, "Not authorized, token is invalid or expired");
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.farmer) {
      return sendError(res, 401, "Not authorized");
    }
    if (!roles.includes(req.farmer.role)) {
      return sendError(
        res,
        403,
        `Role '${req.farmer.role}' is not authorized to access this resource`
      );
    }
    next();
  };
};

module.exports = { protect, authorize };
