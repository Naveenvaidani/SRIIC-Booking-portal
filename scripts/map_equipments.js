const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'Equipment');
const publicEquipDir = path.join(__dirname, '..', 'public', 'equipments');

if (!fs.existsSync(publicEquipDir)) {
  fs.mkdirSync(publicEquipDir, { recursive: true });
}

// Exact mapping from instrument sNo to filename in Equipment/
const mapping = [
  { sNo: 1, file: 'Freezer 5°C celfrost.jfif' },
  { sNo: 2, file: 'Veriti 96-Well Thermal Cycler (Gradient PCR).jfif' },
  { sNo: 3, file: 'Nano Spectrophotometer.jfif' },
  { sNo: 4, file: 'Eppendorf ThermoMixer.jfif' },
  { sNo: 5, file: 'UV Transilluminator.jfif' },
  { sNo: 6, file: 'Electrophoresis Power Supply.jfif' },
  { sNo: 7, file: 'Freezer 5°C.jfif' },
  { sNo: 8, file: 'Freezer (-20°C).jfif' },
  { sNo: 9, file: 'Immucor Gamma.jfif' },
  { sNo: 10, file: 'Table Top Laminar Flow.jfif' },
  { sNo: 11, file: 'Ultra Low Temperature Freezer (-80°C).jfif' },
  { sNo: 12, file: 'Stabilizer.jfif' },
  { sNo: 13, file: 'Microwave Oven.jfif' },
  { sNo: 14, file: 'Autoclave.jfif' },
  { sNo: 15, file: 'Fume Hood.jfif' },
  { sNo: 16, file: 'Centrifuge.jfif' },
  { sNo: 17, file: 'Gel Rocker.jfif' },
  { sNo: 18, file: 'Eppendorf Centrifuge 5424.jfif' },
  { sNo: 19, file: 'Centrifuge.jfif' },
  { sNo: 20, file: 'Magnetic Stirrer.jfif' },
  { sNo: 21, file: 'Mini Centrifuge.jfif' },
  { sNo: 22, file: 'Incubator.jfif' },
  { sNo: 23, file: 'Water Bath.jfif' },
  { sNo: 24, file: 'pH Meter.jfif' },
  { sNo: 25, file: 'Weighing Balance.jfif' },
  { sNo: 26, file: 'Freezer (-20°C) western.jfif' },
  { sNo: 27, file: 'Real-Time PCR (QuantStudio 5).jfif' },
  { sNo: 28, file: 'Centrifuge C8C.jfif' },
  { sNo: 29, file: 'Microscope.jfif' },
  { sNo: 30, file: 'Fridge.jfif' },
];

console.log('Copying images from Equipment to public/equipments and public/instruments...');

for (const item of mapping) {
  const sourceFile = path.join(srcDir, item.file);
  if (!fs.existsSync(sourceFile)) {
    console.error(`ERROR: File not found: ${sourceFile}`);
    continue;
  }
  
  // Destination 1: public/equipments/inst-{sNo}.jpg
  const destJpg = path.join(publicEquipDir, `inst-${item.sNo}.jpg`);
  fs.copyFileSync(sourceFile, destJpg);

  // Destination 2: public/instruments/inst-{sNo}.jpg (for seamless backwards compatibility)
  const destInstJpg = path.join(__dirname, '..', 'public', 'instruments', `inst-${item.sNo}.jpg`);
  fs.copyFileSync(sourceFile, destInstJpg);

  // Destination 3: public/equipments/{original filename}
  const destOrig = path.join(publicEquipDir, item.file);
  fs.copyFileSync(sourceFile, destOrig);

  console.log(`Mapped S.No ${item.sNo}: "${item.file}" -> inst-${item.sNo}.jpg (${fs.statSync(destJpg).size} bytes)`);
}

console.log('Mapping completed successfully.');
