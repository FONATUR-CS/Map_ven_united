const f = require('fs'); 
const d = JSON.parse(f.readFileSync('./src/data/details/licitacion_details.json')); 
const g = JSON.parse(f.readFileSync('./src/data/layers/licitacion/20260331-LICITACIÓN 01 2026.geojson')); 
let matchCount = 0;
g.features.forEach(feat => {
  const clave = feat.properties.CLAVE_GNPI;
  const normalizedClave = clave ? String(clave).replace(/Ø/g, '_') : '';
  const dObj = d.find(o => {
      const lClave = o['CLAVE_GNPI'] ? o['CLAVE_GNPI'].replace(/Ø/g, '_') : '';
      return lClave === normalizedClave;
  });
  if (dObj) matchCount++;
  else console.log('NO MATCH FOR:', clave, feat.properties.Lote);
});
console.log('Matches:', matchCount, '/', g.features.length);
