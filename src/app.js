const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const { appointmentsRouter } = require('./routes/appointments');

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(morgan('dev'));
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'appointment-booking-system' });
  });

  app.use('/api/appointments', appointmentsRouter);

  app.use((err, req, res) => {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  });

  app.use((req, res) => {
    res.status(404).json({
      error: 'Not Found',
      message: 'The requested route does not exist.'
    });
  });

  return app;
}

module.exports = { createApp };
