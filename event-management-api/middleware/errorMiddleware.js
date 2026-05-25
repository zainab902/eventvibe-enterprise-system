const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    error: {
      code: statusCode,
      message: err.message || 'Internal Server Error'
    }
  });
};

// DO NOT use curly braces here. Export the raw middleware function directly!
module.exports = errorHandler;