require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const menuRoutes = require('./routes/menuRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', menuRoutes);

app.listen(PORT, () => {
    console.log(`Warung Admin (App1) berjalan di port ${PORT}`);
});
