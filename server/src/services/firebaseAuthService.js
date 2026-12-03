const logger = require('../utils/logger');
﻿let admin = null;
try {
  admin = require('firebase-admin');
} catch (err) {
  logger.warn('[Firebase] firebase-admin package not available');
}

let isInitialized = false;

const initFirebase = () => {
  if (isInitialized || !admin) return;

  const projectId = process.env.FIREBASE_PROJECT_ID || 'loyal-synthesis-477817-e7';

  // Option 1: Service Account JSON provided via env
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId
      });
      isInitialized = true;
      logger.info('[Firebase] Admin SDK initialized via FIREBASE_SERVICE_ACCOUNT');
      return;
    } catch (err) {
      logger.warn({ err: err.message }, '[Firebase] Failed to parse FIREBASE_SERVICE_ACCOUNT:');
    }
  }

  // Option 2: Default application credentials or project ID fallback
  try {
    admin.initializeApp({
      projectId
    });
    isInitialized = true;
    logger.info({ err: projectId }, '[Firebase] Admin SDK initialized with projectId:');
  } catch (err) {
    logger.warn({ err: err.message }, '[Firebase] Default initialization note:');
  }
};

initFirebase();

const verifyIdToken = async (idToken) => {
  if (!admin || !isInitialized) {
    throw new Error('Firebase Admin SDK is not initialized');
  }
  return await admin.auth().verifyIdToken(idToken);
};

module.exports = {
  verifyIdToken,
  admin
};


