'use strict';

const { createApp } = require('../src/server');
const { CodeStore } = require('../src/store');

const store = new CodeStore();
const app = createApp(store, { serveStatic: false });

module.exports = (req, res) => app(req, res);
