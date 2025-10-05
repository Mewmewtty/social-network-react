const fs = require("fs");
const path = require("path");

const isValidImage = (filename) => {
    const ext = path.extname(filename).toLowerCase().slice(1);
    return ["png", "jpg", "jpeg", "gif"].includes(ext);
};

// Delete invalid uploaded file
const deleteFile = (filePath) => {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
};

const buildPath = (dir, filename) => path.resolve(`./src/images/${dir}/`, filename);

module.exports = { isValidImage, deleteFile, buildPath };