
export function errorHandler(error, req, res, next) {
    console.error(error);

    if (res.headersSent) {
        return next(error);
    }

    let statusCode = error.statusCode || 500;
    let message = error.statusCode ? error.message : "Internal server error";

    if (error.message === "Invalid email or password") {
        statusCode = 401;
        message = error.message;
    }

    if (error.message === "Invalid or expired refresh token") {
        statusCode = 401;
        message = error.message;
    }

    return res.status(statusCode).json({
        success: false,
        message,
    });
}
