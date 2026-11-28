'use strict';

const assert = require('assert');
const http = require('http');
const app = require('../src/app');
const legacyParserPkg = require('legacy-parser/package.json');

function requestJson(port, path) {
  return new Promise((resolve, reject) => {
    const req = http.get(
      {
        hostname: '127.0.0.1',
        port,
        path
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on('error', reject);
  });
}

async function runTests() {
  // Test 1: Verify local workspace package version is 2.4.0
  assert.strictEqual(legacyParserPkg.name, 'legacy-parser');
  assert.strictEqual(legacyParserPkg.version, '2.4.0');
  console.log('PASS: legacy-parser workspace package resolves at version 2.4.0');

  // Test 2: Verify Express app uses legacyParser() successfully
  const server = app.listen(0);
  try {
    const { port } = server.address();
    const res = await requestJson(port, '/parse?input=hello%20deptriage');

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.ok, true);
    assert.strictEqual(res.body.api, 'legacyParser');
    assert.strictEqual(res.body.version, '2.4.0');
    assert.deepStrictEqual(res.body.tokens, ['hello', 'deptriage']);
    console.log('PASS: Express app /parse uses legacyParser() with version 2.4.0');
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
