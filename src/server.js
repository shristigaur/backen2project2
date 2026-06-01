require('dotenv').config();

const { createApp } = require('./app');
const { appointmentStore } = require('./routes/appointments');

const port = process.env.PORT || 3000;
const app = createApp();

async function startServer() {
  await appointmentStore.initialize();

  app.listen(port, () => {
    console.log(`Appointment booking system running on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
