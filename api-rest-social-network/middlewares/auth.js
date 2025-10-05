const { decodeToken } = require("../services/jwt");
const { sendError } = require("../utils/response");

// Auth middleware
exports.auth = (req, res, next) => {
    const header = req.headers.authorization;

    // Check auth header
    if (!header) {
        return sendError(res, "Request doesn't have auth header", null, 403);
    }

    // Ensure "Bearer " prefix
    if (!header.startsWith("Bearer ")) {
        return sendError(res, "Invalid auth format", null, 403);
    }

    // Extract token
    const token = header.slice(7).trim();

   try {
        const payload = decodeToken(token);
        req.user = payload;
        next();
        
    } catch (error) {
        const message = error.message === "Token expired"
            ? "Token expired"
            : "Invalid token";
        return sendError(res, message, null, 401);
    }
}