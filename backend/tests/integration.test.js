const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { createApp } = require('../src/app');
const { initDb, pool } = require('../src/db/pool');

let server;
let baseUrl;
let cookie = '';

function request(method, path, body, extraHeaders = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const opts = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
        ...extraHeaders,
      },
    };
    const req = http.request(opts, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString();
        let data = raw;
        try {
          data = JSON.parse(raw);
        } catch {
          /* text */
        }
        const setCookie = res.headers['set-cookie'];
        if (setCookie) {
          cookie = setCookie.map((c) => c.split(';')[0]).join('; ');
        }
        resolve({ status: res.statusCode, data });
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function multipartUpload(path, boundary, parts) {
  const body = parts.join(`\r\n--${boundary}\r\n`) + `\r\n--${boundary}--\r\n`;
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const req = http.request(
      {
        method: 'POST',
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        headers: {
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
          'Content-Length': Buffer.byteLength(body),
          Cookie: cookie,
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            data: JSON.parse(Buffer.concat(chunks).toString()),
          });
        });
      }
    );
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

before(async () => {
  process.env.SESSION_SECRET = 'test-secret';
  await initDb();
  await pool.query('TRUNCATE versions, repositories, users RESTART IDENTITY CASCADE');
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await pool.end();
  if (server) server.close();
});

test('POST /api/auth/login puis POST /api/repos', async () => {
  cookie = '';
  const reg = await request('POST', '/api/auth/register', {
    username: 'tester',
    password: 'secret123',
  });
  assert.equal(reg.status, 201);

  const login = await request('POST', '/api/auth/login', {
    username: 'tester',
    password: 'secret123',
  });
  assert.equal(login.status, 200);
  assert.equal(login.data.username, 'tester');

  const repo = await request('POST', '/api/repos', { name: 'mon-projet' });
  assert.equal(repo.status, 201);
  assert.equal(repo.data.name, 'mon-projet');
});

test('POST upload puis GET history', async () => {
  const boundary = 'TestBoundary';
  const fileContent = 'hello git mini';
  const upload = await multipartUpload(
    '/api/repos/mon-projet/upload',
    boundary,
    [
      `--${boundary}`,
      'Content-Disposition: form-data; name="file"; filename="readme.txt"',
      'Content-Type: text/plain',
      '',
      fileContent,
    ]
  );
  assert.equal(upload.status, 201);
  assert.equal(upload.data.filename, 'readme.txt');

  const hist = await request('GET', '/api/repos/mon-projet/history');
  assert.equal(hist.status, 200);
  assert.ok(Array.isArray(hist.data));
  assert.ok(hist.data.length >= 1);
  assert.equal(hist.data[0].filename, 'readme.txt');
});
