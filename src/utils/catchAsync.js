// A utility function that takes a controller function as a parameter,
// executes it, and forwards any errors to the global error-handling middleware.

const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default catchAsync;