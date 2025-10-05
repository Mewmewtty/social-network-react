// Core
const fs = require("fs");
const path = require("path");

// Models
const Publication = require("../models/publicationModel");

// Services
const followService = require("../services/followService");

// Utils
const { isValidImage, deleteFile, buildPath } = require("../utils/file");
const { sendError, sendSuccess } = require("../utils/response");

const savePublication = async (req, res) => {
    try {
        //Get body params
        const { text } = req.body;

        if (!text || text.trim() === "") {
            return sendError(res, "Text field is empty", null, 400);
        }

        // Create new publication and asign user
        const newPublication = new Publication({
            text,
            user: req.user.id
        });

        // Save object in database
        const publicationStored = await newPublication.save();

        return sendSuccess(res, { publication: publicationStored }, "Publication saved successfully");

    } catch (error) {
        return sendError(res, "Error saving publication", error);
    }
}

const showPublication = async (req, res) => {
    try {
        // Get publication id
        const publicationId = req.params.id;

        // Find publication
        const publication = await Publication.findById(publicationId)
            .populate("user", "-password -__v -role");

        if (!publication) {
            return sendError(res, "Publication not found", null, 404);
        }

        return sendSuccess(res, { publication }, "Publication loaded successfully");

    } catch (error) {
        return sendError(res, "Error viewing publication", error);
    }
}

const removePublication = async (req, res) => {
    try {
        const publicationId = req.params.id;
        const userId = req.user.id;

        // Find and delete publication
        const deletedPublication = await Publication.findOneAndDelete({
            _id: publicationId,
            user: userId
        });

        if (!deletedPublication) {
            return sendError(res, "Publication not found or not owned by user", null, 404);
        }

        return sendSuccess(res, {
            publication: deletedPublication
        }, "Publication deleted successfully");

    } catch (error) {
        return sendError(res, "Error deleting publication", error);
    }
}

const listUserPublications = async (req, res) => {
    try {
        const userId = req.params.id;
        const page = parseInt(req.params.page) || 1;
        const itemsPerPage = 5;

        // Find publications
        const publications = await Publication.paginate(
            { user: userId },
            {
                page,
                limit: itemsPerPage,
                sort: { created_at: -1 },
                populate: {
                    path: "user",
                    select: "-password -role -__v -email -created_at"
                }
            }
        );

        /* if (!publications.docs || publications.docs.length === 0) {
            return sendError(res, "No publications found", null, 404);
        } */

        return sendSuccess(res, {
            user: userId,
            publications: publications.docs,
            totalDocs: publications.totalDocs,
            totalPages: publications.totalPages,
            currentPage: publications.page,
            itemsPerPage: publications.limit
        }, "User publications listed successfully");

    } catch (error) {
        return sendError(res, "Error listing user publications", error);
    }
}

const upload = async (req, res) => {
    try {
        // Get publication Id
        const publicationId = req.params.id;

        if (!req.file) {
            return sendError(res, "Request without image", null, 400);
        }

        // Get and validate extension
        const { originalname, filename, path: filePath } = req.file;

        if (!isValidImage(originalname)) {
            deleteFile(filePath);
            return sendError(res, "Invalid file extension", null, 400);
        }

        // Get current publication
        const publication = await Publication.findOne({ _id: publicationId, user: req.user.id });

        if (!publication) {
            deleteFile(filePath);
            return sendError(res, "Publication not found or not owned by user", null, 404);
        }

        // Delete previous image if it's not default
        if (publication.image && publication.image !== "default.png") {
            const oldImagePath = path.join(__dirname, "../src/images/publications", publication.image);
            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath);
            }
        }

        // Update image and save
        publication.image = filename;
        await publication.save();

        return sendSuccess(res, {
            publication,
            file: req.file
        }, "Image uploaded successfully");

    } catch (error) {
        return sendError(res, "Error uploading image", error);
    }
}

const getMedia = (req, res) => {
    try {
        // Get URL params
        const file = req.params.image;

        // Build path with utilities
        const filePath = buildPath("publications", file);

        // Check if exists
        if (!fs.existsSync(filePath)) {
            return sendError(res, "Image doesn't exist", null, 404);
        }

        // Return file
        return res.sendFile(filePath);

    } catch (error) {
        return sendError(res, "Error getting image", error);
    }
}

const feed = async (req, res) => {
    try {
        // Get optional page
        const page = parseInt(req.params.page) || 1;
        const itemsPerPage = 5;

        // Get following users
        const { following } = await followService.followUserIds(req.user.id);

        if (!following || following.length === 0) {
            return sendError(res, "You're not following anyone yet", null, 404);
        }

        // Get publications of following users
        const publications = await Publication.paginate(
            { user: { $in: following } },
            {
                page,
                limit: itemsPerPage,
                sort: { created_at: -1 },
                populate: {
                    path: "user",
                    select: "-password -__v -role -email -created_at"
                }
            }
        );

        /* if (!publications.docs || publications.docs.length === 0) {
            return sendError(res, "No publications found", null, 404);
        } */

        return sendSuccess(res, {
            following,
            publications
        }, "Feed loaded successfully");

    } catch (error) {
        return sendError(res, "Error loading feed", error);
    }

}


module.exports = {
    savePublication,
    showPublication,
    removePublication,
    listUserPublications,
    upload,
    getMedia,
    feed
}