const mongoose = require("mongoose");

const connection = async() => {
    try {
        await mongoose.connect("mongodb://localhost:27017/social_network");
        //console.log("Connected to social_network database");

    } catch(error) {
        //console.log(error);
        throw new Error("Cannot connect database");
    }
}

module.exports = connection;