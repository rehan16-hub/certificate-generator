const path = require('path');
const QRCode = require('qrcode');

const url = process.argv[2];
if (!url) {
  console.error('Usage: node make-qr.js <public-url-of-the-page>');
  process.exit(1);
}

const out = path.join(__dirname, 'public', 'qr.png');
QRCode.toFile(out, url, { width: 600, margin: 2 }, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Saved ${out} for ${url}`);
});
