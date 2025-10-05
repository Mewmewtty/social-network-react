const express = require("express");
const router = express.Router();
const multer = require("multer");
const userController = require("../controllers/userController.js");
const auth = require("../middlewares/auth");

// Multer configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "./src/images/avatars/")
    },
    filename: (req, file, cb) => {
        // cb(null, "profile-photo-" + Date.now() + "-" + file.originalname);
        const timestamp = Date.now();
        const originalName = file.originalname.replace(/\s+/g, "-");
        const cleanName = originalName.replace(/[^\w.-]/gi, "");
        cb(null, `profile-photo-${timestamp}-${cleanName}`);
    }
});

const uploads = multer({storage});

router.post("/register", uploads.single("profilePhoto"), userController.register);
router.post("/login", userController.login);
router.get("/profile/:id", auth.auth, userController.profile);
router.get("/list", auth.auth, userController.listUsers);
router.get("/list/:page", auth.auth, userController.listUsers);
router.put("/update", auth.auth, userController.updateUser);
router.post("/upload", [auth.auth, uploads.single("profilePhoto")], userController.upload);
router.get("/avatar/:file", userController.getAvatar);
router.get("/counters/:id", auth.auth, userController.counters);

module.exports = router;