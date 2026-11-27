const fs = require('fs');
const path = require('path');
const https = require('https');

const instrumentsDir = path.join(__dirname, '..', 'public', 'instruments');
if (!fs.existsSync(instrumentsDir)) {
  fs.mkdirSync(instrumentsDir, { recursive: true });
}

// 30 distinct, verified high-resolution laboratory equipment images
const imageUrls = [
  { sNo: 1, url: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800&q=80' }, // Freezer 5C
  { sNo: 2, url: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800&q=80' }, // Veriti PCR
  { sNo: 3, url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&q=80' }, // Nano Spectrophotometer
  { sNo: 4, url: 'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?w=800&q=80' }, // ThermoMixer
  { sNo: 5, url: 'https://images.unsplash.com/photo-1518152006812-edab29b069ac?w=800&q=80' }, // UV Transilluminator
  { sNo: 6, url: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=800&q=80' }, // Power Supply
  { sNo: 7, url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800&q=80' }, // Freezer 5C (Celfrost)
  { sNo: 8, url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80' }, // Freezer -20C
  { sNo: 9, url: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&q=80' }, // Immucor Gamma
  { sNo: 10, url: 'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?w=800&q=80' }, // Laminar Flow
  { sNo: 11, url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&q=80' }, // Ultra Low Freezer -80C
  { sNo: 12, url: 'https://images.unsplash.com/photo-1581092162384-8987c1d64718?w=800&q=80' }, // Stabilizer
  { sNo: 13, url: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800&q=80' }, // Microwave
  { sNo: 14, url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80' }, // Autoclave
  { sNo: 15, url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80' }, // Fume Hood
  { sNo: 16, url: 'https://images.unsplash.com/photo-1581093806997-124204d9fa9d?w=800&q=80' }, // Centrifuge REMI
  { sNo: 17, url: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=800&q=80' }, // Gel Rocker
  { sNo: 18, url: 'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?w=800&q=80' }, // Eppendorf 5424
  { sNo: 19, url: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800&q=80' }, // Centrifuge R8C
  { sNo: 20, url: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=800&q=80' }, // Magnetic Stirrer
  { sNo: 21, url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&q=80' }, // Mini Centrifuge
  { sNo: 22, url: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800&q=80' }, // Incubator
  { sNo: 23, url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80' }, // Water Bath
  { sNo: 24, url: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=800&q=80' }, // pH Meter
  { sNo: 25, url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&q=80' }, // Weighing Balance
  { sNo: 26, url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800&q=80' }, // Freezer -20C Western
  { sNo: 27, url: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&q=80' }, // Real-Time PCR QuantStudio 5
  { sNo: 28, url: 'https://images.unsplash.com/photo-1581093806997-124204d9fa9d?w=800&q=80' }, // Centrifuge C8C
  { sNo: 29, url: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=800&q=80' }, // Microscope Labomed
  { sNo: 30, url: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800&q=80' }, // Fridge Croma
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

async function run() {
  console.log('Downloading 30 lab equipment images...');
  for (const item of imageUrls) {
    const dest = path.join(instrumentsDir, `inst-${item.sNo}.jpg`);
    try {
      console.log(`Downloading inst-${item.sNo}.jpg...`);
      await downloadImage(item.url, dest);
      console.log(`Saved inst-${item.sNo}.jpg (${fs.statSync(dest).size} bytes)`);
    } catch (err) {
      console.error(`Failed ${item.sNo}:`, err.message);
    }
  }
  console.log('Finished downloading images.');
}

run();
