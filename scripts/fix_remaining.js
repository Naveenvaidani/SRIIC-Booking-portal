const fs = require('fs');
const path = require('path');
const https = require('https');

const instrumentsDir = path.join(__dirname, '..', 'public', 'instruments');

const fixes = [
  { sNo: 10, url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80' }, // Laminar Flow Hood / Clean Bench
  { sNo: 11, url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800&q=80' }, // -80C Cryo Cold Vault
  { sNo: 25, url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&q=80' }, // Analytical Weighing Balance
];

function downloadImage(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        https.get(response.headers.location, (res2) => {
          res2.pipe(file);
          file.on('finish', () => { file.close(); resolve(); });
        }).on('error', reject);
      } else {
        response.pipe(file);
        file.on('finish', () => { file.close(); resolve(); });
      }
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function fix() {
  for (const item of fixes) {
    const dest = path.join(instrumentsDir, `inst-${item.sNo}.jpg`);
    await downloadImage(item.url, dest);
    console.log(`Saved inst-${item.sNo}.jpg (${fs.statSync(dest).size} bytes)`);
  }
}

fix();
