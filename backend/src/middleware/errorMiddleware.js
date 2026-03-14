function notFoundHandler(req, res, _next) {
  res.status(404).json({ error: "Not Found", path: req.originalUrl });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  const status = err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(status).json({ error: message });
}

module.exports = { notFoundHandler, errorHandler };

