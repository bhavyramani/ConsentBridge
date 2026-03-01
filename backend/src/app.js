const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes/api');

/**
 * Express application configuration.
 * Sets up middleware and API routes.
 */
const app = express();

app.use(express.json());
app.use(cors());

app.use('/api', apiRoutes);

module.exports = app;
