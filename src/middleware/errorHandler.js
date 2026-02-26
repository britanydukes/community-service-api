module.exports = (err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;

  res.status(status).json({
    status: "error",
    message: err.message || "Internal Server Error",
    data: null,
  });
};