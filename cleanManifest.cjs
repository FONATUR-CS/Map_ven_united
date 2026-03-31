const fs = require('fs');

const manifestPath = 'src/data/manifests/lotImagesManifest.js';
let manifestContent = fs.readFileSync(manifestPath, 'utf8');
const extractRegex = /export const LOT_IMAGES_MANIFEST = (\{[\s\S]*?\});/m;
const match = manifestContent.match(extractRegex);
if (match) {
  let manifestObj = eval('(' + match[1] + ')');
  let changed = false;
  if ('³' in manifestObj) {
    delete manifestObj['³'];
    changed = true;
  }
  if ('' in manifestObj) {
    delete manifestObj[''];
    changed = true;
  }
  if (changed) {
    const newStr = `export const LOT_IMAGES_MANIFEST = ${JSON.stringify(manifestObj, null, 2)};`;
    const newContent = manifestContent.replace(extractRegex, newStr);
    fs.writeFileSync(manifestPath, newContent, 'utf8');
    console.log('Cleaned up garbage keys from manifest');
  } else {
    console.log('No garbage keys found.');
  }
} else {
  console.log('Could not parse manifest or match regex.');
}
