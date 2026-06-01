const { MongoClient } = require('mongodb');

const mongoUri = process.env.MONGODB_URI;
const mongoDbName = process.env.MONGODB_DB_NAME || 'appointment-booking-system';

let clientPromise;
let collectionPromise;

async function connectClient() {
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not set. Add it to your .env file.');
  }

  if (!clientPromise) {
    const client = new MongoClient(mongoUri);
    clientPromise = client.connect();
  }

  return clientPromise;
}

async function getAppointmentsCollection() {
  if (!collectionPromise) {
    collectionPromise = (async () => {
      const client = await connectClient();
      const collection = client.db(mongoDbName).collection('appointments');

      await collection.createIndex({ id: 1 }, { unique: true });
      await collection.createIndex({ startTime: 1 });

      return collection;
    })();
  }

  return collectionPromise;
}

module.exports = { getAppointmentsCollection };