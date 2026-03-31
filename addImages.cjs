const fs = require('fs');
const path = require('path');

const basePath = 'public/HUATULCO';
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

// Read existing manifest
let manifestContent = fs.readFileSync(manifestPath, 'utf8');
// The file is a JS module exporting LOT_IMAGES_MANIFEST.
// Let's parse it by extracting the JSON between the export and the end.
const extractRegex = /export const LOT_IMAGES_MANIFEST = (\{[\s\S]*?\});/m;
const match = manifestContent.match(extractRegex);
if (!match) {
  console.error("Could not find LOT_IMAGES_MANIFEST inside the file");
  process.exit(1);
}

let manifestObj = {};
try {
  manifestObj = eval('(' + match[1] + ')'); // Safely evaluate since it's formatting
} catch(e) {
  console.error("Eval error", e);
  process.exit(1);
}

let addedCount = 0;
// Scan directories
const folders = fs.readdirSync(basePath);
const foundDirs = folders.filter(f => dirsToMatch.includes(f));

foundDirs.forEach(dirName => {
  const images = [];
  try {
    const files = fs.readdirSync(path.join(basePath, dirName));
    files.forEach(file => {
      // only accept image extensions
      if (/\.(jpg|jpeg|png|webp|gif)$/i.test(file)) {
        images.push(file);
      }
    });

    if (images.length > 0) {
      // Format the id matching the convention. Many are just ID string, maybe with trailing _ stripped or kept
      const pureId = dirName.slice(0, -1);
      manifestObj[pureId] = {
        folder: "Huatulco",
        id: dirName,
        images: images.sort()
      };
      addedCount++;
    }
  } catch(e) {
    console.error(`Folder ${dirName} missing or unreadable`);
  }
});

// Format back to JS
const newStr = `export const LOT_IMAGES_MANIFEST = ${JSON.stringify(manifestObj, null, 2)};`;
const newContent = manifestContent.replace(extractRegex, newStr);

fs.writeFileSync(manifestPath, newContent, 'utf8');
console.log(`Updated manifest successfully! Added/Updated ${addedCount} entries.`);
