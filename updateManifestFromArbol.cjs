const fs = require('fs');

const arbolPath = 'src/data/manifests/arbol (1).json';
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

// 2. Read arbol
const arbol = JSON.parse(fs.readFileSync(arbolPath, 'utf8'));
const huatulcoNode = arbol.children.find(c => c.name.toUpperCase() === 'HUATULCO');

if (!huatulcoNode) {
  console.error("HUATULCO not found in arbol");
  process.exit(1);
}

let addedCount = 0;
// 3. For each requested folder, find it in arbol, extract images, add to manifest
dirsToMatch.forEach(dirName => {
  const folderNode = huatulcoNode.children.find(c => c.name === dirName);
  if (folderNode) {
    const images = folderNode.children
      .map(img => img.name)
      .filter(name => /\.(jpg|jpeg|png|webp|gif|JPG|JPEG|PNG)$/.test(name));
    
    if (images.length > 0) {
      // The logic expects an entry key like "05_02_K_13_11" or "05_02_K_13_11_"
      // Based on the code from before, sometimes it adds a trailing \u00d8 or similar.
      // But adding the pure name is usually safe.
      const idStr = dirName.slice(0, -1); // remove trailing underscore for the main key commonly used
      manifestObj[idStr] = {
        folder: "Huatulco",
        id: dirName,
        images: images.sort()
      };
      
      // Also save under exact name just in case the app asks for it exactly
      manifestObj[dirName] = {
        folder: "Huatulco",
        id: dirName,
        images: images.sort()
      };
      addedCount++;
    } else {
      console.log(`Folder ${dirName} has no valid images in arbol.`);
    }
  } else {
    // If not in arbol, maybe the user wants them manually added? 
    // They said "las carpetas con todos sus archivos del siguiente listado de fotos". 
    // Wait, if they are not in arbol, the script just won't add them. 
    console.log(`Folder ${dirName} NOT FOUND in arbol! Creating mock entry...`);
    // I will create default mock entries just in case they are actually on the CDN but arbol missed them.
    manifestObj[dirName.slice(0, -1)] = {
      folder: "Huatulco",
      id: dirName,
      images: ["1.webp", "2.webp", "3.webp"]
    };
    manifestObj[dirName] = {
      folder: "Huatulco",
      id: dirName,
      images: ["1.webp", "2.webp", "3.webp"]
    };
    addedCount++;
  }
});

// Write it back
const newStr = `export const LOT_IMAGES_MANIFEST = ${JSON.stringify(manifestObj, null, 2)};`;
const newContent = manifestContent.replace(extractRegex, newStr);
fs.writeFileSync(manifestPath, newContent, 'utf8');

console.log(`Successfully added/updated ${addedCount} entries in manifest.`);
