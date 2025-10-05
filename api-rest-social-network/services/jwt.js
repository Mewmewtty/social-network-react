const jwt = require("jwt-simple");
const moment = require("moment");

// Secret key
const key = process.env.JWT_SECRET;

// Generate tokens
const createToken = (user) => {
    const payload = {
        id: user._id,
        name: user.name,
        surname: user.surname,
        nick: user.nick,
        bio: user.bio,
        email: user.email,
        role: user.role,
        image: user.image,
        iat: moment().unix(),
        exp: moment().add(30, "days").unix()
    }

    // Return encrypted JWT token
    return jwt.encode(payload, key);
}

const decodeToken = (token) => {
    try {
        const payload = jwt.decode(token, key);
        if (payload.exp <= moment().unix()) {
            throw new Error("Token expired");
        }
        return payload;
    } catch (error) {
        throw new Error("Invalid token");
    }
};


module.exports = {
    createToken,
    decodeToken
}
