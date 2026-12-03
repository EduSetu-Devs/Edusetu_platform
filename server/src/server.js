const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const logger = require('./utils/logger');

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { loadSecretsFromFiles } = require('./config/secrets');
loadSecretsFromFiles();

const { validateEnvironment } = require('./config/validateEnv');
validateEnvironment();

// Ensure all database models and relationships are registered
require('./models');

const app = require('./app');
const { connectDB } = require('./config/db');
const { initSocket } = require('./socket');
const { startTeachingSessionReminderWorker } = require('./services/teachingSessionReminder');
const { seedIndianTutorsIfNeeded } = require('./services/seedIndianTutors');

const PORT = process.env.PORT || 5000;

// Initialize Database connection and start HTTP + WebSocket server
const startServer = async () => {
  try {
    // Attempt database connection and table synchronization
    await connectDB();
    seedIndianTutorsIfNeeded().catch((err) => logger.warn({ err: err.message }, '[Startup Seeder Error]:'));

    // Create HTTP server instance
    const httpServer = http.createServer(app);

    // Initialize Socket.IO with WebSocket authentication
    const io = initSocket(httpServer);
    startTeachingSessionReminderWorker();

    // Start listening on configured port
    const server = httpServer.listen(PORT, () => {
      logger.info('====================================================');
      logger.info(`ðŸš€ EduSetu Backend Server running in [${process.env.NODE_ENV || 'development'}] mode`);
      logger.info(`ðŸŒ Server URL: http://localhost:${PORT}`);
      logger.info(`âš¡ WebSocket Server: Ready for real-time events`);
      logger.info(`ðŸ©º Health check: http://localhost:${PORT}/api/health`);
      logger.info('====================================================');
    });

    // Graceful shutdown handling
    const gracefulShutdown = (signal) => {
      logger.info(`\n[Server] Received ${signal}. Closing HTTP and WebSocket server gracefully...`);
      server.close(() => {
        logger.info('[Server] HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

  } catch (error) {
    logger.error({ err: error }, '[Server Error] Failed to start server:');
    process.exit(1);
  }
};

startServer();


