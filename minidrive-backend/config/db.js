const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  // Validate MONGO_URI
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not defined in environment variables');
    process.exit(1);
  }

  try {
    // Set mongoose connection options
    mongoose.set('strictQuery', true);
    
    // Connect with advanced options
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 15000, // Timeout after 15s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s
      family: 4, // Use IPv4, skip trying IPv6
      maxPoolSize: 50,
      minPoolSize: 10,
      maxIdleTimeMS: 10000,
      connectTimeoutMS: 10000,
      heartbeatFrequencyMS: 30000
    });

    // Log successful connection
    console.log('MongoDB connected successfully');
    console.log('Connection Details:');
    console.log('  Database:', mongoose.connection.name);
    console.log('  Host:', mongoose.connection.host);
    console.log('  Port:', mongoose.connection.port);
    console.log('  Ready State:', mongoose.connection.readyState);

    // Connection event handlers
    mongoose.connection.on('connected', () => {
      console.log('Mongoose connected to DB');
    });

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
      // Try to reconnect
      setTimeout(() => {
        mongoose.connect(process.env.MONGO_URI).catch(console.error);
      }, 5000);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected. Attempting to reconnect...');
      setTimeout(() => {
        mongoose.connect(process.env.MONGO_URI).catch(console.error);
      }, 5000);
    });

    // Handle application termination
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        console.log('MongoDB connection closed through app termination');
        process.exit(0);
      } catch (err) {
        console.error('Error closing MongoDB connection:', err);
        process.exit(1);
      }
    });

    return mongoose.connection;

  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    if (err.name === 'MongoServerSelectionError') {
      console.error('Could not connect to any MongoDB server');
      console.error('Please check:');
      console.error('1. MongoDB URI is correct');
      console.error('2. MongoDB server is running');
      console.error('3. Network connectivity');
      console.error('4. Firewall settings');
    }
    // Exit with failure
    process.exit(1);
  }
};

module.exports = connectDB;