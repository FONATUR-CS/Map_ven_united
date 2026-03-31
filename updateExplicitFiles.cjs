const fs = require('fs');

const rawTxt = fs.readFileSync('rawFolderList.txt', 'utf8');
const manifestPath = 'src/data/manifests/lotImagesManifest.js';

const lines = rawTxt.split('\n');

const foldersDict = {};
let currentFolder = null;

lines.forEach(line => {
  const tLine = line.trim();
  if (!tLine) return;
  
  if (!tLine.toLowerCase().endsWith('.webp')) {
    // it's a folder 
    currentFolder = tLine;
    foldersDict[currentFolder] = [];
  } else {
    // it's a file
    let fileName = tLine.replace(/^³\s*/, '').trim();
    if (currentFolder) {
      foldersDict[currentFolder].push(fileName);
    }
  }
});

let manifestContent = fs.readFileSync(manifestPath, 'utf8');
const extractRegex = /export const LOT_IMAGES_MANIFEST = (\{[\s\S]*?\});/m;
const match = manifestContent.match(extractRegex);
let manifestObj = eval('(' + match[1] + ')');

let numUpdates = 0;
for (const [folderId, images] of Object.entries(foldersDict)) {
  const keyTrimmed = folderId.slice(0, -1);
  
  if (manifestObj[keyTrimmed]) {
    manifestObj[keyTrimmed].images = images;
    numUpdates++;
  } else {
    manifestObj[keyTrimmed] = {
      folder: "Huatulco",
      id: folderId,
      images: images
    };
    numUpdates++;
  }
  
  if (manifestObj[folderId]) {
    manifestObj[folderId].images = images;
    numUpdates++;
  }
}

const newStr = `export const LOT_IMAGES_MANIFEST = ${JSON.stringify(manifestObj, null, 2)};`;
const newContent = manifestContent.replace(extractRegex, newStr);
fs.writeFileSync(manifestPath, newContent, 'utf8');

console.log(`Successfully updated ${numUpdates} sub-entries.`);
console.dir(foldersDict, { depth: null });
