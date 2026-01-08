const XLSX = require('xlsx');
const fs = require('fs');

// Read the Excel file
const workbook = XLSX.readFile('Kamar Plan.xlsx');

// Get the first sheet
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];

// Convert to JSON
const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

// Print the data to understand structure
console.log('Sheet name:', sheetName);
console.log('\nFirst 20 rows:');
console.log(JSON.stringify(data.slice(0, 20), null, 2));

// Also write to a file for easier inspection
fs.writeFileSync('excel-data.json', JSON.stringify(data, null, 2));
console.log('\nFull data written to excel-data.json');
