// Models
const Follow = require("../models/followModel");
const User = require("../models/userModel");

// Services
const followService = require("../services/followService");

// Utils
const { sendError, sendSuccess } = require("../utils/response");

const saveFollow = async (req, res) => {
    try {
        const currentId = req.user.id;
        const { followed } = req.body;

        if (!followed || followed === currentId) {
            return sendError(res, "Invalid user");
        }

        // Check if the follow already exists
        const alreadyFollowing = await Follow.findOne({
            user: currentId,
            followed
        });

        if (alreadyFollowing) {
            return sendError(res, "You already follow this user", null, 409);
        }

        // Create follow model object
        const newFollow = new Follow({
            user: currentId,
            followed
        });

        // Save object in database
        const followStored = await newFollow.save();

        return sendSuccess(res, { follow: followStored }, "Follow saved successfully");

    } catch (error) {
        return sendError(res, "Error saving follow", error);
    }
}

const unfollow = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const followedId = req.params.id;

        if (!followedId || followedId === currentUserId) {
            return sendError(res, "Invalid followed user ID", null, 400);
        }

        // Find and delete the follow
        const deleted = await Follow.findOneAndDelete({
            user: currentUserId,
            followed: followedId
        });

        if (!deleted) {
            return sendError(res, "You were not following this user", null, 404);
        }

        return sendSuccess(res, {
            unfollowed: followedId
        }, "User unfollowed successfully");

    } catch (error) {
        return sendError(res, "Error trying to unfollow user", error);
    }
}

const followings = async (req, res) => {
    try {
        const userId = req.params.id || req.user.id;
        const page = parseInt(req.params.page || req.query.page, 10) || 1;
        const itemsPerPage = 5;

        // Find follows
        const result = await Follow.paginate(
            { user: userId },
            {
                page,
                limit: itemsPerPage,
                populate: {
                    path: "followed",
                    select: "-password -role -__v -email", lean: true
                }
            }
        );

        // Get array of IDs
        const followUserIds = await followService.followUserIds(req.user.id);

        return sendSuccess(res, {
            follows: result.docs,
            total: result.totalDocs,
            totalPages: result.totalPages,
            currentPage: result.page,
            user_following: followUserIds.following,
            user_follow_me: followUserIds.followers
        }, "Followings listed successfully");

    } catch (error) {
        return sendError(res, "Error listing followings", error);
    }
}

const followers = async (req, res) => {
    try {
        const userId = req.params.id || req.user.id;
        const page = parseInt(req.params.page || req.query.page, 10) || 1;
        const itemsPerPage = 5;

        // Find follows
        const result = await Follow.paginate(
            { followed: userId },
            {
                page,
                limit: itemsPerPage,
                populate: {
                    path: "user",
                    select: "-password -role -__v -email", lean: true
                }
            }
        );

        // Get array of IDs
        const followUserIds = await followService.followUserIds(req.user.id);

        return sendSuccess(res, {
            followers: result.docs,
            total: result.totalDocs,
            totalPages: result.totalPages,
            currentPage: result.page,
            user_following: followUserIds.following,
            user_follow_me: followUserIds.followers
        }, "Followers listed successfully");

    } catch (error) {
        return sendError(res, "Error listing followers", error);
    }
}


module.exports = {
    saveFollow,
    unfollow,
    followings,
    followers
};