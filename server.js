const express = require('express');
const authRoutes = require('./routes/authRoutes');
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const app = express();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.DB_URI;

// middleware
app.use(express.json());
app.set('view engine', 'ejs');

// routes
app.get('/', (req, res) => {
    res.render('home');
});

app.use(authRoutes);

// connect DB + start server
mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log("Connected to MongoDB");

        // ensure indexes exist (SAFE - does NOT delete data)
        await User.syncIndexes();

        console.log("Indexes:", await User.collection.indexes());

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Database connection failed:", err);
    });