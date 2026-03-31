const fs = require('fs');

const csvPath = 'src/data/layers/licitacion/Publicación Huatulco 30-03-2026.csv';
const jsonPath = 'src/data/details/licitacion_details.json';

const csv = fs.readFileSync(csvPath, 'utf8');
const lines = csv.split(/\r?\n/);
if (lines.length === 0) process.exit(0);

// Simple CSV parser for quoted fields
function parseLine(line) {
  let inQuote = false;
  let current = '';
  const result = [];
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuote && line[i+1] === '"') {
        current += '"';
        i++; // skip escaped quote
      } else {
        inQuote = !inQuote;
      }
    } else if (char === ',' && !inQuote) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

let headerString = lines[0].replace(/^\uFEFF/g, ''); // Strip BOM
const headers = parseLine(headerString).map(h => h.trim());
console.log('Headers:', headers);

const data = [];
for (let i = 1; i < lines.length; i++) {
  if (!lines[i].trim()) continue;
  const row = parseLine(lines[i]);
  const obj = {};
  headers.forEach((h, idx) => {
    obj[h] = row[idx] ? row[idx].trim() : '';
  });
  data.push(obj);
}

fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2));
console.log('Successfully created', jsonPath);
