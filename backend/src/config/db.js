const mongoose = require('mongoose');

let isConnected = false;
let dbType = 'none';

async function connectDB(customUri) {
  const uri = customUri || process.env.MONGODB_URI;

  if (!uri) {
    console.warn('⚠️  MONGODB_URI environment variable not set.');
    console.warn('ℹ️  Running in standalone in-memory fallback mode. Atlas connection can be configured at any time.');
    dbType = 'memory';
    isConnected = false;
    return { isConnected: false, mode: 'memory' };
  }

  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    isConnected = true;
    dbType = uri.includes('mongodb+srv://') ? 'atlas' : 'mongodb';
    process.env.MONGODB_URI = uri;

    // Browser-provided URI is session-only. Configure .env manually for persistent setup.

    console.log(`✅ MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
    return { isConnected: true, mode: dbType, host: conn.connection.host, name: conn.connection.name };
  } catch (error) {
    console.error('MongoDB connection failed. Check configuration and network connectivity.');
    isConnected = false;
    dbType = 'memory_fallback';
    return { isConnected: false, mode: 'memory_fallback', error: 'MongoDB connection failed.' };
  }
}

function getDbStatus() {
  return {
    connected: isConnected && mongoose.connection.readyState === 1,
    mode: isConnected ? dbType : 'memory',
    readyState: mongoose.connection.readyState,
    host: isConnected ? mongoose.connection.host : null,
    name: isConnected ? mongoose.connection.name : null,
  };
}

module.exports = { connectDB, getDbStatus };
