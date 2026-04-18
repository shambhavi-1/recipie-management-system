require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { getEsClient } = require('./config/elasticsearch');
const getRedis = require('./config/redis');
const { initSocket } = require('./sockets');
const { startCleanupJob } = require('./jobs/cleanup.job');

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();

    // Pre-initialize background services (non-blocking)
    getEsClient();
    // Redis is initialized by require() above because it exports the function result

    // Create HTTP server so Socket.io can share it
    const httpServer = http.createServer(app);

    // Initialize Socket.io
    initSocket(httpServer);

    // Start background jobs
    startCleanupJob();

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`\n🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
      console.log(`📡 API:     http://localhost:${PORT}/api/v1`);
      console.log(`❤️  Health:  http://localhost:${PORT}/api/v1/health`);
      console.log(`🔌 Sockets: ws://localhost:${PORT}\n`);
    });

    // ─── Graceful Shutdown ───
    const shutdown = (signal) => {
      console.log(`\n${signal} received — shutting down gracefully...`);
      httpServer.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
      });
      // Force exit after 10s
      setTimeout(() => process.exit(1), 10_000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT',  () => shutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
