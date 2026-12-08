const NodeCache = require('node-cache');

// Shared in-memory cache instance with 60s default TTL
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
