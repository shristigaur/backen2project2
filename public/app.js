const bookingForm = document.getElementById('bookingForm');
const appointmentsList = document.getElementById('appointmentsList');
const formStatus = document.getElementById('formStatus');
const refreshButton = document.getElementById('refreshButton');

async function fetchAppointments() {
  const response = await fetch('/api/appointments');
  const payload = await response.json();
  return payload.data || [];
}

function renderAppointments(appointments) {
  if (!appointments.length) {
    appointmentsList.innerHTML = '<div class="empty-state">No appointments booked yet. Create the first one from the form.</div>';
    return;
  }

  appointmentsList.innerHTML = appointments
    .map((appointment) => `
      <article class="card">
        <div class="tag">${new Date(appointment.startTime).toLocaleString()}</div>
        <h3>${appointment.customerName}</h3>
        <p><strong>Service:</strong> ${appointment.service}</p>
        <p><strong>Email:</strong> ${appointment.customerEmail}</p>
        <p><strong>Duration:</strong> ${appointment.durationMinutes} minutes</p>
        ${appointment.notes ? `<p><strong>Notes:</strong> ${appointment.notes}</p>` : ''}
      </article>
    `)
    .join('');
}

async function refreshAppointments() {
  const appointments = await fetchAppointments();
  renderAppointments(appointments);
}

bookingForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formStatus.textContent = 'Saving appointment...';

  const formData = new FormData(bookingForm);
  const payload = Object.fromEntries(formData.entries());
  payload.durationMinutes = Number(payload.durationMinutes);
  payload.startTime = new Date(payload.startTime).toISOString();

  try {
    const response = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || result.errors?.[0] || 'Unable to create appointment.');
    }

    bookingForm.reset();
    bookingForm.elements.durationMinutes.value = 30;
    formStatus.textContent = 'Appointment created successfully.';
    await refreshAppointments();
  } catch (error) {
    formStatus.textContent = error.message;
  }
});

refreshButton.addEventListener('click', refreshAppointments);

refreshAppointments().catch(() => {
  formStatus.textContent = 'Unable to load appointments.';
});
