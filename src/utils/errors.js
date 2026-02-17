// Extend Error to add custom properties like error messages
export class BaseError extends Error{
    constructor(message, statusCode,errorCode){
        super(message);

        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.isOperational = this.isOperational;

        Error.captureStackTrace(this, this.constructor);
    }
}


// HTTP-related Error - Runs when the client sends an invalid request
export class BadRequest extends BaseError {
    constructor(message = "Invalid request"){
        super(message, 400, "Bad Request");
    }
}


// Unauthorized access error
export class Unauthorized extends BaseError {
    constructor(message = "Unauthorized access"){
        super(message, 400, "Unauthorized");
    }
}


// Authenticated but not authorized (forbidden access)
export class Forbidden extends BaseError {
    constructor(message = "You do not have permission to perform this action"){
        super(message, 403, "Forbidden");
    }
}


// Resource not found error
export class NotFound extends BaseError {
  constructor(message = "Resource not found") {
    super(message, 404, "NotFound");
  }
}

