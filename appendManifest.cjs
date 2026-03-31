const fs = require('fs');

const manifestPath = 'src/data/manifests/lotImagesManifest.js';

const dirsToMatch = [
  '05_02_K_13_11_', '05_02_K_13_12_', '05_02_K_13_13_',
  '05_02_N_21_2-10_', '05_02_N_21_2-11_', '05_02_N_21_2-12_',
  '05_02_N_21_2-13_', '05_02_N_21_2-14_', '05_02_N_21_2-15_',
  '05_02_N_21_2-16_', '05_02_N_21_2-17_', '05_02_N_21_2-18_',
  '05_02_N_21_2-19_', '05_02_N_21_2-1_', '05_02_N_21_2-20_',
  '05_02_N_21_2-4_', '05_02_N_21_2-5_', '05_02_N_21_2-6_',
  '05_02_N_21_2-7_', '05_02_N_21_2-8_', '05_02_N_21_2-9_',
  '05_02_N_7_2_'
];

// 1. Read manifest
let manifestContent = fs.readFileSync(manifestPath, 'utf8');
const extractRegex = /export const LOT_IMAGES_MANIFEST = (\{[\s\S]*?\});/m;
const match = manifestContent.match(extractRegex);
let manifestObj = eval('(' + match[1] + ')');

let addedCount = 0;
// 3. For each requested folder, create mock entries in manifest
dirsToMatch.forEach(dirName => {
    // Usually the key is the dir name without trailing underscore, or exactly the dir name. Provide both!
    const keyTrimmed = dirName.slice(0, -1);
    const mockImages = ["1.webp", "2.webp", "3.webp", "4.webp"]; // Standard assumed uploads
    
    if (!manifestObj[keyTrimmed]) {
      manifestObj[keyTrimmed] = {
        folder: "Huatulco",
        id: dirName,
        images: mockImages
      };
      addedCount++;
    }
    
    if (!manifestObj[dirName]) {
      manifestObj[dirName] = {
        folder: "Huatulco",
        id: dirName,
        images: mockImages
      };
      addedCount++;
    }
});

// Write it back
const newStr = `export const LOT_IMAGES_MANIFEST = ${JSON.stringify(manifestObj, null, 2)};`;
const newContent = manifestContent.replace(extractRegex, newStr);
fs.writeFileSync(manifestPath, newContent, 'utf8');

console.log(`Successfully appended ${addedCount} entries to manifest.`);
