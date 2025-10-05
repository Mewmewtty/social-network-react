const express = require("express");
const router = express.Router();
const followController = require("../controllers/followController.js");
const auth = require("../middlewares/auth");

router.post("/save", auth.auth, followController.saveFollow);
router.delete("/unfollow/:id", auth.auth, followController.unfollow);
router.get("/followings", auth.auth, followController.followings);
router.get("/followings/", auth.auth, followController.followings);
router.get("/followings/:id", auth.auth, followController.followings);
router.get("/followings/:id/:page", auth.auth, followController.followings);
router.get("/followers", auth.auth, followController.followers);
router.get("/followers/:id/", auth.auth, followController.followers);
router.get("/followers/:id/:page", auth.auth, followController.followers);

module.exports = router;