/**
 * Export Demo for Time Intelligence Engine
 * Shows usage of exportToJson/exportToCsv on analysis results.
 * Logs outputs to console for developer illustration.
 */

const { analyzeTimeLogs, exportToJson, exportToCsv } = require('./src/index');

// Sample time entries (minimal for demo)
const timeEntries = [
  {
    date: '2023-10-01',
    startTime: '09:00',
    endTime: '12:00',
    category: 'work',
    subCategory: 'deep'
  },
  {
    date: '2023-10-01',
    startTime: '16:00',
    endTime: '17:00',
    category: 'leisure'
  }
];

console.log('=== Time Intelligence Export Demo ===\n');

// Run analysis
const analysis = analyzeTimeLogs(timeEntries);
console.log('Analysis summary:', analysis.summary);

// Export to JSON (pretty)
const jsonOutput = exportToJson(analysis, { pretty: true });
console.log('\n=== JSON Export ===');
console.log(jsonOutput);

// Export to CSV
const csvOutput = exportToCsv(analysis);
console.log('\n=== CSV Export ===');
console.log(csvOutput);
console.log('\nDemo complete. Exports are reusable strings (JSON object / flattened CSV).');
