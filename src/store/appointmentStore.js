const { randomUUID } = require('crypto');
const { getAppointmentsCollection } = require('./mongoClient');

class AppointmentStore {
  constructor() {
    this.useMemory = false;
    this.appointments = [];
  }

  async initialize() {
    try {
      await getAppointmentsCollection();
      this.useMemory = false;
    } catch {
      this.useMemory = true;
      console.warn('MongoDB unavailable, using in-memory appointment store for this session.');
    }
  }

  async list() {
    if (this.useMemory) {
      return [...this.appointments].sort((left, right) => new Date(left.startTime) - new Date(right.startTime));
    }

    const collection = await getAppointmentsCollection();
    return collection.find({}).sort({ startTime: 1 }).toArray();
  }

  async getById(id) {
    if (this.useMemory) {
      return this.appointments.find((appointment) => appointment.id === id) || null;
    }

    const collection = await getAppointmentsCollection();
    return collection.findOne({ id });
  }

  async create(payload) {
    if (this.useMemory) {
      const now = new Date().toISOString();
      const appointment = {
        id: randomUUID(),
        ...payload,
        createdAt: now,
        updatedAt: now
      };

      this.appointments.push(appointment);
      return appointment;
    }

    const collection = await getAppointmentsCollection();
    const now = new Date().toISOString();
    const appointment = {
      id: randomUUID(),
      ...payload,
      createdAt: now,
      updatedAt: now
    };

    await collection.insertOne(appointment);
    return appointment;
  }

  async update(id, payload) {
    if (this.useMemory) {
      const index = this.appointments.findIndex((appointment) => appointment.id === id);

      if (index === -1) {
        return null;
      }

      const updated = {
        ...this.appointments[index],
        ...payload,
        id,
        updatedAt: new Date().toISOString()
      };

      this.appointments[index] = updated;
      return updated;
    }

    const collection = await getAppointmentsCollection();
    const updatedAt = new Date().toISOString();

    const result = await collection.findOneAndUpdate(
      { id },
      {
        $set: {
          ...payload,
          id,
          updatedAt
        }
      },
      { returnDocument: 'after' }
    );

    return result.value;
  }

  async delete(id) {
    if (this.useMemory) {
      const index = this.appointments.findIndex((appointment) => appointment.id === id);

      if (index === -1) {
        return false;
      }

      this.appointments.splice(index, 1);
      return true;
    }

    const collection = await getAppointmentsCollection();
    const result = await collection.deleteOne({ id });
    return result.deletedCount > 0;
  }

  async overlaps(startTime, endTime, excludeId = null) {
    if (this.useMemory) {
      const newStart = new Date(startTime).getTime();
      const newEnd = new Date(endTime).getTime();

      return this.appointments.some((appointment) => {
        if (excludeId && appointment.id === excludeId) {
          return false;
        }

        const existingStart = new Date(appointment.startTime).getTime();
        const existingEnd = new Date(appointment.endTime).getTime();
        return newStart < existingEnd && newEnd > existingStart;
      });
    }

    const collection = await getAppointmentsCollection();
    const query = {
      startTime: { $lt: endTime },
      endTime: { $gt: startTime }
    };

    if (excludeId) {
      query.id = { $ne: excludeId };
    }

    const overlap = await collection.findOne(query, { projection: { _id: 1 } });
    return Boolean(overlap);
  }
}

module.exports = { AppointmentStore };
