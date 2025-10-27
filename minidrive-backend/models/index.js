const mongoose = require('mongoose');

const db = {};
db.mongoose = mongoose;
db.File = require('./File');
db.User = require('./User');

module.exports = db;
