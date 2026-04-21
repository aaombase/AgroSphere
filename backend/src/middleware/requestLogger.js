const ServiceLog = require("../models/ServiceLog");

const requestLogger = async (req, res, next) => {
  req._startTime = Date.now();
  req._serviceLogs = [];

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const executionTime = Date.now() - req._startTime;

    if (req._serviceLogs.length > 0) {
      Promise.all(
        req._serviceLogs.map((log) =>
          ServiceLog.create({
            ...log,
            farmerId: req.farmer?._id || null,
            totalExecutionMs: executionTime,
          }).catch((err) =>
            console.error("Failed to save service log:", err.message)
          )
        )
      );
    }

    return originalJson(body);
  };

  next();
};

module.exports = requestLogger;
