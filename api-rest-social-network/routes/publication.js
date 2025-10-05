const express = require("express");
const router = express.Router();
const multer = require("multer");
const publicationController = require("../controllers/publicationController.js");
const check = require("../middlewares/auth");

// Multer configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "./src/images/publications/")
    },
    filename: (req, file, cb) => {
        // cb(null, "pub-" + Date.now() + "-" + file.originalname);
        const timestamp = Date.now();
        const originalName = file.originalname.replace(/\s+/g, "-");
        const cleanName = originalName.replace(/[^\w.-]/gi, "");
        cb(null, `pub-${timestamp}-${cleanName}`);
    }
});

const uploads = multer({storage});

router.post("/save", check.auth, publicationController.savePublication);
router.get("/detail/:id", check.auth, publicationController.showPublication);
router.delete("/delete/:id", check.auth, publicationController.removePublication);
router.get("/user/:id", check.auth, publicationController.listUserPublications);
router.get("/user/:id/:page", check.auth, publicationController.listUserPublications);
router.post("/upload/:id", [check.auth, uploads.single("image")], publicationController.upload);
router.get("/media/:image", publicationController.getMedia);
router.get("/feed", check.auth, publicationController.feed);
router.get("/feed/:page", check.auth, publicationController.feed);

module.exports = router;