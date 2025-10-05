const Publication = require("../models/publicationModel");
const mongoosePaginate = require("mongoose-paginate-v2");

const {Schema, model} = require("mongoose");

const publicationSchema = Schema({
    user: {
        type: Schema.ObjectId,
        ref: "User"
    },
    text: {
        type: String,
        required: true
    },
    image: String,
    created_at: {
        type: Date,
        default: Date.now
    }
});
publicationSchema.plugin(mongoosePaginate);
module.exports = model("Publication", publicationSchema, "publications");