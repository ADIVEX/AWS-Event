'use strict';

const path = require('path');

let appInstance = null;
let initError = null;

function getApp() {
  if (appInstance) return appInstance;
  if (initError) throw initError;
  try {
    const { createApp } = require('../server');
    appInstance = createApp({ rootDir: path.resolve(__dirname, '..') });
    return appInstance;
  } catch (err) {
    initError = err;
    throw err;
  }
}

module.exports = async (req, res) => {
  try {
    const { handleRequest } = getApp();
    return await handleRequest(req, res);
  } catch (err) {
    console.error('Vercel function error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({
        error: 'Server initialization or request failed',
        message: err && err.message ? err.message : String(err),
        code: err && err.code ? err.code : undefined,
        nodeVersion: process.version
      }));
    }
  }
};
