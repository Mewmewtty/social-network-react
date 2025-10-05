const Follow = require("../models/followModel");

const followUserIds = async (currentUserId) => {
    try {
        // Get following info
        const [followingDocs, followerDocs] = await Promise.all([
            Follow.find({ user: currentUserId }).select("followed -_id"),
            Follow.find({ followed: currentUserId }).select("user -_id")
        ]);

        const following = followingDocs.map(doc => doc.followed);
        const followers = followerDocs.map(doc => doc.user);

        return { following, followers };

    } catch (error) {
        throw new Error("Error in followUserIds: " + error.message);
    }

}

const followThisUser = async (currentUserId, profileUserId) => {
    try {
        const [isFollowing, isFollowed] = await Promise.all([
            Follow.exists({ user: currentUserId, followed: profileUserId }),
            Follow.exists({ user: profileUserId, followed: currentUserId })
        ]);

        return {
            following: Boolean(isFollowing),
            followed: Boolean(isFollowed)
        };

    } catch (error) {
       throw new Error("Error in followThisUser: " + error.message);
    }
}

module.exports = {
    followUserIds,
    followThisUser
}