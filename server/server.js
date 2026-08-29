require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Production-ready CORS configuration
const corsOptions = process.env.CORS_ORIGIN 
  ? { origin: process.env.CORS_ORIGIN.split(',').map(o => o.trim()), credentials: true }
  : {};
app.use(cors(corsOptions));
app.use(express.json());

// Routes
const farmersRouter = require('./routes/farmers');
const farmsRouter = require('./routes/farms');
const cropsRouter = require('./routes/crops');
const diagnoseRouter = require('./routes/diagnose');
const weatherRouter = require('./routes/weather');
const advisoryRouter = require('./routes/advisory');
const alertsRouter = require('./routes/alerts');
const historyRouter = require('./routes/history');

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'AgriSense backend is running'
  });
});

// API Routes
app.use('/api/farmers', farmersRouter);
app.use('/api/farms', farmsRouter);
app.use('/api/crops', cropsRouter);
app.use('/api/diagnose', diagnoseRouter);
app.use('/api/weather', weatherRouter);
app.use('/api/advisory', advisoryRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/history', historyRouter);

app.listen(PORT, () => {
  console.log(`AgriSense server running on port ${PORT}`);
});
