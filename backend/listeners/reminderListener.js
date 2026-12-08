const appointmentEvents = require('../events/appointmentEvents');

// Subscribe once to async reminder notifications without blocking HTTP responses
appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()}`);

    // Simulate async SMS gateway delay (2 seconds)
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const dateStr = new Date(date).toISOString().slice(0, 10);
    console.log(`[REMINDER] done ${new Date().toISOString()}`);
    console.log(
      `SMS reminder sent for ${appointmentNo} with Dr ${doctorName} on ${dateStr} at ${timeSlot}`
    );
  } catch (err) {
    // Log errors safely so background listener never crashes the server
    console.error('[REMINDER] error:', err.message);
  }
});
