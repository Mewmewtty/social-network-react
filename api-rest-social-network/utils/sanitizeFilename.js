const sanitizeFilename = (filename) => {
    return filename
        .replace(/\s+/g, "_")         // Replace white spaces with _
        .replace(/[()]/g, "")         // Remove parentheses
        .replace(/[^a-zA-Z0-9._-]/g, "") // Remove other rare characters
        .toLowerCase();               // (optional) force lowercase
};

module.exports = sanitizeFilename;