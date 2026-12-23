const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'public');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
};
const port = Number(process.env.PORT) || 3000;
// On Render (RENDER env var is set), listen on all addresses so the site is public.
const host = process.env.RENDER ? '0.0.0.0' : '127.0.0.1';

// Allowed student names (from the attendance sheet, 21.12.2026).
const students = [
  'ELAKKIYA R',
  'JANANI A D',
  'JANANI V M',
  'JITHUSHA SHRI A',
  'JOSHINI S J',
  'KANISHKA DARSHANA J',
  'KEERTHANA M',
  'MOHAMED RAYAN I',
  'MOHAMMED ADIL A',
  'MOHANRAJ B',
  'NANDHAKUMAR J',
  'NANDHINI E',
  'MANJULA M',
  'NITHISH B',
  'NITHYA SRI E',
  'NIVETHA K',
  'NIVETHA S S',
  'PAVITHRA M',
  'RAKSHAN N',
  'RASIKA M',
  'REHAN AHAMED A',
  'ROMIYA SRI P',
  'RUDHARSHINI S',
  'SAKUNTHALADEVI R',
  'SAMITHA D',
  'SARUMATHY R C',
  'SHACHIN SANKAR G K',
  'SHALINI T',
  'SIVAMITHRA K',
  'SREE VADHANA S',
  'SRIMATHI M',
  'SRIMATHI V',
  'SUGASH K',
  'VAISHNAVI S',
  'VISHNU P',
];

const normalize = (s) => String(s || '').trim().replace(/\s+/g, ' ').toUpperCase();

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://x');

    if (req.method === 'POST' && url.pathname === '/api/login') {
      let raw = '';
      req.on('data', (chunk) => {
        raw += chunk;
        if (raw.length > 1000) req.destroy();
      });
      req.on('end', () => {
        let name = '';
        try {
          name = JSON.parse(raw).name;
        } catch (e) {
          return sendJson(res, 400, { error: 'Invalid request.' });
        }
        const wanted = normalize(name);
        const match = students.find((s) => normalize(s) === wanted);
        if (!match) {
          return sendJson(res, 404, { error: 'Name not found. Type your name exactly as in the list.' });
        }
        sendJson(res, 200, { name: match });
      });
      return;
    }

    const urlPath = decodeURIComponent(url.pathname);
    const file = path.join(root, urlPath === '/' ? 'index.html' : urlPath);
    if (!file.startsWith(root)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end('Not found');
      }
      res.writeHead(200, {
        'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      });
      res.end(data);
    });
  })
  .listen(port, host, () => console.log(`http://${host}:${port}`));
