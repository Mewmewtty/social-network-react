require("dotenv").config();

// Dependencies
const express = require("express");
const cors = require("cors");
const connection = require("./database/connection");

// Connect to database
connection();

// Create server
const app = express();
const port = process.env.PORT || 3900;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const userRoutes = require("./routes/user");
const publicationRoutes = require("./routes/publication");
const followRoutes = require("./routes/follow");

app.use("/api/user", userRoutes);
app.use("/api/publication", publicationRoutes);
app.use("/api/follow", followRoutes);

/* // Default route (can be removed in prod)
app.get("/", (req, res) => {
    return res.status(200).json({
        status: "success",
        message: "API Social Network running"
    });
}); */

// Start server
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});