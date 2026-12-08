const EventEmitter = require('events');

class AppointmentEvents extends EventEmitter {}

// Export one shared emitter instance across controllers and listeners
module.exports = new AppointmentEvents();
