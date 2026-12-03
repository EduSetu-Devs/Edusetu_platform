const { Server } = require('socket.io');
const { verifyToken } = require('./utils/tokenHandler');
const { parseCookies, SESSION_COOKIE_NAME } = require('./utils/authCookie');
const { createCorsOriginValidator } = require('./utils/originUtils');
const { TeachingSession, TeachingSessionParticipant, TeacherProfile, StudentProfile, User, Attendance } = require('./models');
const logger = require('./utils/logger');

let io = null;

/**
 * Enable the Redis adapter so realtime events fan out across every server
 * instance. The adapter packages are declared dependencies, so a failure here
 * is a real deployment problem and is reported as an error rather than being
 * swallowed into a silent in-memory fallback.
 */
const enableRedisAdapter = async () => {
  if (!process.env.REDIS_URL) return;

  try {
    const { createAdapter } = require('@socket.io/redis-adapter');
    const { createClient } = require('redis');

    const pubClient = createClient({ url: process.env.REDIS_URL });
    const subClient = pubClient.duplicate();
    await Promise.all([pubClient.connect(), subClient.connect()]);
    io.adapter(createAdapter(pubClient, subClient));
    logger.info('Socket.IO Redis adapter enabled for multi-instance scaling');
  } catch (err) {
    logger.error(
      { err: err.message },
      'Socket.IO Redis adapter failed to initialise - realtime events will NOT fan out across instances'
    );
  }
};

/**
 * Initialize Socket.IO with HTTP server and JWT authentication
 * @param {Object} httpServer - Node.js HTTP Server instance
 * @returns {Object} Socket.IO instance
 */
const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: createCorsOriginValidator(),
      credentials: true,
      methods: ['GET', 'POST']
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Optional Redis adapter for horizontal scaling across multiple server instances
  enableRedisAdapter();

  // Socket Authentication Middleware
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake);
      const rawToken =
        cookies[SESSION_COOKIE_NAME] ||
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization;

      if (!rawToken) {
        return next(new Error('Authentication error: Missing token'));
      }

      const token = rawToken.startsWith('Bearer ') ? rawToken.slice(7).trim() : rawToken.trim();
      const decoded = verifyToken(token);

      const userId = decoded?.userId || decoded?.id;
      if (!decoded || !userId) {
        return next(new Error('Authentication error: Invalid or expired token'));
      }

      const activeUser = await User.findByPk(userId, { attributes: ['id', 'name', 'role', 'isActive'] });
      if (!activeUser || !activeUser.isActive || activeUser.role !== decoded.role) {
        return next(new Error('Authentication error: User is not authorized'));
      }

      socket.user = {
        id: activeUser.id,
        role: activeUser.role,
        name: activeUser.name,
        ...decoded
      };
      return next();
    } catch (err) {
      return next(new Error('Authentication error: Token validation failed'));
    }
  });

  // Socket Connection Handling
  io.on('connection', (socket) => {
    const user = socket.user;
    const userRoom = `user_${user.id}`;
    socket.join(userRoom);

    logger.info(`[Socket] User connected: ${user.name || 'User'} (ID: ${user.id}, Role: ${user.role}) joined ${userRoom}`);

    socket.emit('authenticated', {
      success: true,
      user: {
        id: user.id,
        role: user.role,
        name: user.name
      },
      room: userRoom
    });

    // Optional heartbeat ping/pong
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: Date.now() });
    });

    const getAuthorizedClassroom = async (sessionId) => {
      const session = await TeachingSession.findOne({
        where: { id: sessionId, mode: 'ONLINE' },
        include: [
          { model: TeacherProfile, as: 'teacherProfile', include: [{ model: User, as: 'user', attributes: ['id', 'name'] }] },
          { model: StudentProfile, as: 'studentProfile', include: [{ model: User, as: 'user', attributes: ['id', 'name'] }] }
        ]
      });

      if (!session || !['SCHEDULED', 'LIVE'].includes(session.status) ||
          (session.tutorRequestId && session.bookingStatus !== 'CONFIRMED')) return null;

      const teacherAuthorized = socket.user.role === 'teacher' && session.teacherProfile?.userId === socket.user.id;
      const studentAuthorized = socket.user.role === 'student' && session.studentProfile?.userId === socket.user.id;
      if (!teacherAuthorized && !studentAuthorized) return null;
      return session;
    };

    socket.on('classroom:join', async (payload = {}, acknowledge = () => {}) => {
      try {
        const session = await getAuthorizedClassroom(Number(payload.sessionId));
        if (!session) return acknowledge({ success: false, message: 'Classroom access denied' });
        if (session.status !== 'LIVE') return acknowledge({ success: false, message: 'Class has not started yet' });

        const room = `classroom:${session.id}`;
        socket.join(room);
        socket.data.classroomId = session.id;
        socket.data.classroomRoom = room;
        socket.data.classroomRole = socket.user.role;

        const [participant] = await TeachingSessionParticipant.findOrCreate({
          where: { teachingSessionId: session.id, userId: socket.user.id },
          defaults: { teachingSessionId: session.id, userId: socket.user.id, role: socket.user.role, joinedAt: new Date() }
        });
        await participant.update({ joinedAt: new Date(), leftAt: null });

        if (socket.user.role === 'student') {
          await Attendance.findOrCreate({
            where: {
              studentProfileId: session.studentProfileId,
              date: session.scheduledDate,
              subject: session.subjectName || session.title
            },
            defaults: {
              status: 'present',
              subject: session.subjectName || session.title,
              markedBy: session.teacherProfile?.userId || null,
              remarks: `Online teaching session ${session.id} joined at ${new Date().toISOString()}`
            }
          });
        }

        socket.to(room).emit('classroom:participant-joined', {
          userId: socket.user.id,
          name: socket.user.name || session.studentProfile?.user?.name || session.teacherProfile?.user?.name || 'Participant',
          role: socket.user.role
        });
        return acknowledge({ success: true, sessionId: session.id, room, role: socket.user.role });
      } catch (error) {
        logger.error({ err: error.message }, '[Socket Classroom Join Error]:');
        return acknowledge({ success: false, message: 'Unable to join classroom' });
      }
    });

    socket.on('classroom:leave', () => {
      if (!socket.data.classroomRoom) return;
      socket.to(socket.data.classroomRoom).emit('classroom:participant-left', {
        userId: socket.user.id,
        role: socket.data.classroomRole
      });
      TeachingSessionParticipant.update(
        { leftAt: new Date() },
        { where: { teachingSessionId: socket.data.classroomId, userId: socket.user.id, leftAt: null } }
      ).catch((error) => logger.error({ err: error.message }, '[Socket Classroom Leave Error]:'));
      socket.leave(socket.data.classroomRoom);
      socket.data.classroomId = null;
      socket.data.classroomRoom = null;
    });

    const relayToClassroom = (event, payload) => {
      if (!socket.data.classroomRoom) return;
      socket.to(socket.data.classroomRoom).emit(event, payload);
    };

    const isValidWebRtcPayload = (payload) => {
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;
      try {
        return JSON.stringify(payload).length <= 32768;
      } catch {
        return false;
      }
    };

    socket.on('webrtc:offer', (payload) => {
      if (isValidWebRtcPayload(payload)) relayToClassroom('webrtc:offer', payload);
    });
    socket.on('webrtc:answer', (payload) => {
      if (isValidWebRtcPayload(payload)) relayToClassroom('webrtc:answer', payload);
    });
    socket.on('webrtc:ice-candidate', (payload) => {
      if (isValidWebRtcPayload(payload)) relayToClassroom('webrtc:ice-candidate', payload);
    });
    socket.on('classroom:chat-message', (payload = {}) => {
      const message = typeof payload.message === 'string' ? payload.message.trim().slice(0, 2000) : '';
      if (!message || !socket.data.classroomRoom) return;
      relayToClassroom('classroom:chat-message', {
        message,
        sender: { userId: socket.user.id, name: socket.user.name || 'Participant', role: socket.user.role },
        createdAt: new Date().toISOString()
      });
    });
    socket.on('classroom:screen-share-started', () => relayToClassroom('classroom:screen-share-started', { userId: socket.user.id }));
    socket.on('classroom:screen-share-stopped', () => relayToClassroom('classroom:screen-share-stopped', { userId: socket.user.id }));

    socket.on('disconnect', (reason) => {
      if (socket.data.classroomRoom) {
        socket.to(socket.data.classroomRoom).emit('classroom:participant-left', {
          userId: socket.user.id,
          role: socket.data.classroomRole
        });
        TeachingSessionParticipant.update(
          { leftAt: new Date() },
          { where: { teachingSessionId: socket.data.classroomId, userId: socket.user.id, leftAt: null } }
        ).catch((error) => logger.error({ err: error.message }, '[Socket Classroom Disconnect Error]:'));
      }
      logger.info(`[Socket] User disconnected: ID ${user.id} (${reason})`);
    });
  });

  return io;
};

/**
 * Get active Socket.IO instance
 */
const getIO = () => {
  return io;
};

/**
 * Emit event to a specific user's private room safely
 */
const emitToUser = (userId, event, payload) => {
  if (!io || !userId) return false;
  try {
    io.to(`user_${userId}`).emit(event, payload);
    return true;
  } catch (err) {
    logger.error(`[Socket emitToUser Error]: ${err.message}`);
    return false;
  }
};

/**
 * Emit event to multiple users' private rooms safely
 */
const emitToUsers = (userIds = [], event, payload) => {
  if (!io || !Array.isArray(userIds) || userIds.length === 0) return false;
  try {
    userIds.forEach((uid) => {
      if (uid) io.to(`user_${uid}`).emit(event, payload);
    });
    return true;
  } catch (err) {
    logger.error(`[Socket emitToUsers Error]: ${err.message}`);
    return false;
  }
};

const emitToClassroom = (sessionId, event, payload) => {
  if (!io || !sessionId) return false;
  try {
    io.to(`classroom:${sessionId}`).emit(event, payload);
    return true;
  } catch (err) {
    logger.error(`[Socket emitToClassroom Error]: ${err.message}`);
    return false;
  }
};

/**
 * Emit new message event to recipient
 */
const emitNewMessage = (recipientUserId, messageData) => {
  return emitNewMessageToIO(io, recipientUserId, messageData);
};

const emitNewMessageToIO = (socketServer, recipientUserId, messageData) => {
  if (!socketServer || !recipientUserId) return false;
  try {
    socketServer.to(`user_${recipientUserId}`).emit('message:new', messageData);
    return true;
  } catch (err) {
    logger.error(`[Socket emitNewMessage Error]: ${err.message}`);
    return false;
  }
};

/**
 * Emit new notification event to recipient
 */
const emitNewNotification = (recipientUserId, notificationData) => {
  return emitToUser(recipientUserId, 'notification:new', notificationData);
};

module.exports = {
  initSocket,
  getIO,
  emitToUser,
  emitToUsers,
  emitToClassroom,
  emitNewMessage,
  emitNewMessageToIO,
  emitNewNotification
};


