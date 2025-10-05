const sendError = (res, message, error = null, code = 500) => {
    return res.status(code).json({
        status: "error",
        message,
        error: error?.message || undefined
    });
};

const sendSuccess = (res, data = {}, message = "Success") => {
    return res.status(200).json({
        status: "success",
        message,
        ...data
    });
};

module.exports = { sendError, sendSuccess };