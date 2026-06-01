const express = require('express');
const { AppointmentStore } = require('../store/appointmentStore');

const appointmentsRouter = express.Router();
const store = new AppointmentStore();

function isValidDate(value) {
  return !Number.isNaN(new Date(value).getTime());
}

function toAppointmentWindow(payload) {
  const durationMinutes = Number(payload.durationMinutes);
  const startTime = new Date(payload.startTime);
  const endTime = new Date(startTime.getTime() + durationMinutes * 60000);

  return {
    customerName: String(payload.customerName || '').trim(),
    customerEmail: String(payload.customerEmail || '').trim().toLowerCase(),
    service: String(payload.service || '').trim(),
    notes: String(payload.notes || '').trim(),
    durationMinutes,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString()
  };
}

function validatePayload(payload) {
  const errors = [];

  if (!String(payload.customerName || '').trim()) {
    errors.push('customerName is required.');
  }

  const email = String(payload.customerEmail || '').trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('customerEmail must be a valid email address.');
  }

  if (!String(payload.service || '').trim()) {
    errors.push('service is required.');
  }

  if (!isValidDate(payload.startTime)) {
    errors.push('startTime must be a valid ISO date string.');
  }

  const durationMinutes = Number(payload.durationMinutes);
  if (!Number.isInteger(durationMinutes) || durationMinutes < 15) {
    errors.push('durationMinutes must be an integer of at least 15.');
  }

  return errors;
}

appointmentsRouter.get('/', async (req, res, next) => {
  try {
    res.json({
      data: await store.list()
    });
  } catch (error) {
    next(error);
  }
});

appointmentsRouter.get('/availability/daily/:date', async (req, res, next) => {
  try {
    const requestedDate = String(req.params.date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
      return res.status(400).json({ error: 'date must use YYYY-MM-DD format.' });
    }

    const booked = (await store.list()).filter((appointment) => appointment.startTime.startsWith(requestedDate));
    return res.json({ data: booked });
  } catch (error) {
    next(error);
  }
});

appointmentsRouter.get('/:id', async (req, res, next) => {
  try {
    const appointment = await store.getById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    return res.json({ data: appointment });
  } catch (error) {
    next(error);
  }
});

appointmentsRouter.post('/', async (req, res, next) => {
  try {
    const errors = validatePayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const appointment = toAppointmentWindow(req.body);
    if (await store.overlaps(appointment.startTime, appointment.endTime)) {
      return res.status(409).json({ error: 'This time slot is already booked.' });
    }

    const created = await store.create(appointment);
    return res.status(201).json({ data: created });
  } catch (error) {
    next(error);
  }
});

appointmentsRouter.put('/:id', async (req, res, next) => {
  try {
    const current = await store.getById(req.params.id);
    if (!current) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    const mergedPayload = {
      customerName: req.body.customerName ?? current.customerName,
      customerEmail: req.body.customerEmail ?? current.customerEmail,
      service: req.body.service ?? current.service,
      notes: req.body.notes ?? current.notes,
      startTime: req.body.startTime ?? current.startTime,
      durationMinutes: req.body.durationMinutes ?? current.durationMinutes
    };

    const errors = validatePayload(mergedPayload);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const appointment = toAppointmentWindow(mergedPayload);
    if (await store.overlaps(appointment.startTime, appointment.endTime, current.id)) {
      return res.status(409).json({ error: 'This time slot is already booked.' });
    }

    const updated = await store.update(req.params.id, appointment);
    return res.json({ data: updated });
  } catch (error) {
    next(error);
  }
});

appointmentsRouter.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await store.delete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = { appointmentsRouter, appointmentStore: store };
