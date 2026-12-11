'use strict';

const path = require('path');
const { createApp } = require('../server');

let appInstance = null;
let initPromise = null;

function getApp() {
  if (!appInstance) {
    appInstance = createApp({ rootDir: path.resolve(__dirname, '..') });
    initPromise = appInstance.store.init().catch(err => {
      console.error('DB init failed:', err.message);
      appInstance = null;
      initPromise = null;
      throw err;
    });
  }
  return appInstance;
}

module.exports = async (req, res) => {
  const app = getApp();
  await initPromise;
  return app.handleRequest(req, res);
};
