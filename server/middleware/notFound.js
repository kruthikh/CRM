const AppError = require('../utils/AppError');

exports.notFound = (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found on this server.`, 404));
};
