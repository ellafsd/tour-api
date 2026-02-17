import { BaseError } from "../utils/errors.js";

const errorHandler = (err, req, res, next) => {
  // Set a default message for unknown errors
  if (!(err instanceof BaseError)) {
    console.log("❌ UNKNOWN ERROR:", err);

    err = new BaseError(
      "An unexpected error occurred",
      500,
      "INTERNAL_SERVER_ERROR"
    );
  }

  // Prepare the response object
  const response = {
    status: "error",
    message: err.message,
    code: err.errorCode,
  };

  // Include extra error details in development mode
  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  // Send the response to the client
  res.status(err.statusCode).json(response);
};

export default errorHandler;
