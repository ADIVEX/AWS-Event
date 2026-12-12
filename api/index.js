'use strict';

const path = require('path');
const { createApp } = require('../server');

let appInstance = null;

function getApp() {
  if (!appInstance) {
    appInstance = createApp({ rootDir: path.resolve(__dirname, '..') });
  }
  return appInstance;
}

module.exports = async (req, res) => {
  const { handleRequest } = getApp();
  return handleRequest(req, res);
};
