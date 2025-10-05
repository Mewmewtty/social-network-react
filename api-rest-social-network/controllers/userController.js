// Core modules
const fs = require("fs");
const path = require("path");

// Third-party modules
const bcrypt = require("bcrypt");

// Models
const User = require("../models/userModel");
const Follow = require("../models/followModel");
const Publication = require("../models/publicationModel");

// Services
const { createToken } = require("../services/jwt");
const followService = require("../services/followService");
const validate = require("../helpers/validate");

// Utils
const { isValidImage, deleteFile, buildPath } = require("../utils/file");
const { sendError, sendSuccess } = require("../utils/response");


// Register user
const register = async (req, res) => {
    try {
        // Validate + sanitize inputs (throws on error)
        let sanitized;

        try {
            sanitized = validate(req.body);
        } catch (err) {
            return sendError(res, err.details?.join(", ") || "Incorrect validation", null, 400);
        }

        // Get data from request
        const { name, nick, surname, email, bio, password } = sanitized;

        // Check for existing email or nick
        const existing = await User.findOne({
            $or: [{ email }, { nick: nick.toLowerCase() }],
        }).lean();

        if (existing) {
            return sendError(res, "User already exists", null, 400);
        }

        // Encrypt password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Set image if provided
        const image = req.file?.filename || "default.png";

        // Create user object with encrypted password
        const newUser = new User({
            name,
            surname,
            nick,
            bio,
            email: email.toLowerCase(),
            password: hashedPassword,
            image
        });

        // Save user in database
        const savedUser = await newUser.save();

        const { password: _, ...userWithoutPassword } = savedUser.toObject();

        return sendSuccess(res, { user: userWithoutPassword }, "User registered successfully");

    } catch (error) {
        // Handle unique index duplication gracefully if you have unique indexes
        if (error?.code === 11000) {
            return sendError(res, "User already exists", error, 400);
        }
        return sendError(res, "Error registering user", error);
    }
};

// Login user
const login = async (req, res) => {
    try {
        // Get user params
        let { email, password } = req.body || {};
        email = (email || "").toLowerCase().trim();

        if (!email || !password) {
            return sendError(res, "All fields are required", null, 400);
        }

        // Find user by email
        const user = await User.findOne({ email }).lean();

        if (!user) return sendError(res, "Invalid credentials", null, 401);

        // Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return sendError(res, "Invalid credentials", null, 401);

        // Return token
        const token = createToken(user);

        // Remove password before returning
        const userClean = {
            id: user._id,
            name: user.name,
            surname: user.surname,
            nick: user.nick,
            bio: user.bio,
            image: user.image
        };

        return sendSuccess(res, { user: userClean, token }, "Login successful");


    } catch (error) {
        return sendError(res, "Login error", error);
    }
};

// User profile
const profile = async (req, res) => {
    // Get id from URL
    const profileId = req.params.id;
    const currentUserId = req.user.id

    try {
        // Get user data 
        const user = await User.findById(profileId).select("-password -__v -role").lean();;

        if (!user) return sendError(res, "User doesn't exist", null, 404);

        // Clean user object (no password, role, etc.)
        const userClean = {
            id: user._id,
            name: user.name,
            surname: user.surname,
            nick: user.nick,
            email: user.email,
            image: user.image,
            bio: user.bio,
            created_at: user.created_at
        };

        // Get follow info
        const followInfo = await followService.followThisUser(currentUserId, profileId);
        const followings = await followService.followUserIds(profileId);

        return sendSuccess(res, {
            current: currentUserId,
            user: userClean,
            following: followInfo.following,
            followed: followInfo.followed,
            following_users: followings
        }, "User profile loaded successfully");

    } catch (error) {
        return sendError(res, "Error loading profile", error);
    }
};

const listUsers = async (req, res) => {

    try {
        // Get page number from params or default to 1
        const page = Math.max(parseInt(req.params.page) || 1, 1);

        // Find and paginate users
        const result = await User.paginate(
            { _id: { $ne: req.user.id } }, // Exclude current user
            {
                page,
                limit: 5,
                sort: { _id: 1 },
                select: "-password -__v -role", lean: true
            }
        );

        if (!result.docs || result.docs.length === 0) {
            return sendError(res, "No users found", null, 200);
        }

        // Get which users is following on current page
        const pageUserIds = (result.docs || []).map(u => u._id);
        let user_following = [];
        if (pageUserIds.length) {
            const followingDocs = await Follow.find({
                user: req.user.id,
                followed: { $in: pageUserIds }
            }).select("followed -_id").lean();

            user_following = followingDocs.map(d => String(d.followed));
        }

        return sendSuccess(res, {
            users: result.docs || [],
            totalDocs: result.totalDocs || 0,
            totalPages: result.totalPages || 0,
            currentPage: result.page || page,
            itemsPerPage: result.limit || 5,
            user_following
        }, "Users listed successfully");

    } catch (error) {
        return sendError(res, "Error fetching users", error);
    }
};

const updateUser = async (req, res) => {
    try {
        // Get user from request
        const userId = req.user.id;
        const updates = { ...req.body };

        // Normalize email and nick
        if (updates.email) updates.email = updates.email.toString().trim().toLowerCase();
        if (updates.nick) updates.nick = updates.nick.toString().trim().toLowerCase();

        // Check for existing users with same email or nick (excluding current user)
        const conflictUser = await User.findOne({
            $or: [
                { email: updates.email },
                { nick: updates.nick }
            ],
            _id: { $ne: userId }
        });

        if (conflictUser) {
            return sendError(res, "Email or nick already in use by another user", null, 409);
        }

        // Hash password if it's being updated
        if (typeof updates.password === "string" && updates.password.trim()) {
            updates.password = await bcrypt.hash(updates.password, 10);
        } else {
            delete updates.password;
        }
        delete updates.role; delete updates.__v; delete updates._id;

        // Update user
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updates,
            { new: true, select: "-password -__v -role" }
        ).lean();

        if (!updatedUser) {
            return sendError(res, "User not found", null, 404);
        }
        return sendSuccess(res, { user: updatedUser }, "User updated successfully");

    } catch (error) {
        return sendError(res, "Error updating user", error);
    }
};

const upload = async (req, res) => {
    try {
        if (!req.file) return sendError(res, "Request without image", null, 400);

        const { originalname, filename, path: filePath } = req.file;

        // Validate extension
        if (!isValidImage(originalname)) {
            deleteFile(filePath);
            return sendError(res, "Invalid file extension", null, 400);
        }

        // Get current user to check existing image
        const user = await User.findById(req.user.id);
        if (!user) {
            deleteFile(filePath);
            return sendError(res, "User not found", null, 404);
        }

        // Remove previous image if it exists and is not the default
        if (user.image && user.image !== "default.png") {
            const oldImagePath = path.join(__dirname, "../src/images/avatars", user.image);
            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath);
            }
        }

        // Update user with new image
        const userUpdated = await User.findByIdAndUpdate(
            req.user.id,
            { image: filename },
            { new: true, select: "-password -__v -role" }
        ).lean();

        const userClean = {
            id: userUpdated._id,
            name: userUpdated.name,
            nick: userUpdated.nick,
            email: userUpdated.email,
            image: userUpdated.image,
            created_at: userUpdated.created_at
        };

        return sendSuccess(res, { user: userClean, file: req.file }, "Image uploaded successfully");

    } catch (error) {
        return sendError(res, "Error uploading image", error);
    }
};

const getAvatar = (req, res) => {
    try {
        // Get URL params
        const file = req.params.file;

        // Build path using utilities
        const filePath = buildPath("avatars", file);

        // Check if exists
        if (!fs.existsSync(filePath)) {
            return sendError(res, "Image doesn't exist", null, 404);
        }

        // Return file
        return res.sendFile(filePath);

    } catch (error) {
        return sendError(res, "Error getting avatar", error);
    }
};

const counters = async (req, res) => {
    let userId = req.params.id || req.user.id;

    try {
        const [following, followed, publications] = await Promise.all([
            Follow.countDocuments({ user: userId }),
            Follow.countDocuments({ followed: userId }),
            Publication.countDocuments({ user: userId })
        ]);

        return sendSuccess(res, {
            userId,
            following: following,
            followed: followed,
            publications: publications
        }, "User counters loaded successfully");

    } catch (error) {
        return sendError(res, "Error in counters", error);
    }
};

module.exports = {
    register,
    login,
    profile,
    listUsers,
    updateUser,
    upload,
    getAvatar,
    counters
}