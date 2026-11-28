'use strict';

const express = require('express');
const { legacyParser } = require('legacy-parser');

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/parse', (req, res) => {
  const input = req.query.input || '';
  const result = legacyParser(input);
  res.json(result);
});

app.post('/parse', (req, res) => {
  const input = (req.body && req.body.input) || '';
  const result = legacyParser(input);
  res.json(result);
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

module.exports = app;
