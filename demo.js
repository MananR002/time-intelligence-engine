/**
 * Demo for Time Intelligence Engine
 * Shows typical developer usage: import public API, provide sample time logs,
 * run analysis, and view readable output (metrics, insights, recommendations).
 */

const { analyzeTimeLogs } = require('./src/index'); // In real use: require('time-intelligence-engine')

// Realistic sample time entries (mix of work, deep, recovery over 3 days)
const timeEntries = [
  // Day 1: Balanced deep work + recovery
  {
    date: '2023-10-01',
    startTime: '08:00',
    endTime: '11:30',
    category: 'work',
    subCategory: 'deep',
    description: 'Focused project planning'
  },
  {
    date: '2023-10-01',
    startTime: '13:00',
    endTime: '15:00',
    category: 'work',
    description: 'Team meetings'
  },
  {
    date: '2023-10-01',
    startTime: '16:00',
    endTime: '17:00',
    category: 'leisure',
    description: 'Walk'
  },
  // Day 2: Heavy work, some recovery
  {
    date: '2023-10-02',
    startTime: '09:00',
    endTime: '18:00',
    category: 'work',
    subCategory: 'shallow',
    description: 'Admin and emails'
  },
  {
    date: '2023-10-02',
    startTime: '19:00',
    endTime: '20:30',
    category: 'exercise'
  },
  // Day 3: Recovery focused, light work
  {
    date: '2023-10-03',
    startTime: '10:00',
    endTime: '11:00',
    category: 'sleep'
  },
  {
    date: '2023-10-03',
    startTime: '14:00',
    endTime: '15:30',
    category: 'work',
    subCategory: 'deep',
    description: 'Creative coding'
  },
  {
    date: '2023-10-03',
    startTime: '18:00',
    endTime: '19:00',
    category: 'meal'
  }
];

// Optional: custom config to tune thresholds
const customConfig = {
  thresholds: {
    deepWorkHigh: 60,              // Lower for demo to show 'high'
    burnoutHighAvgDailyHours: 9    // Adjust risk sensitivity
  }
};

console.log('=== Time Intelligence Engine Demo ===');
console.log('Input entries:', timeEntries.length, 'logs over 3 days\n');

const analysis = analyzeTimeLogs(timeEntries, customConfig);

console.dir(analysis, { depth: 3, colors: true });

console.log('\n=== Summary ===');
console.log(analysis.summary);
console.log('Burnout risk:', analysis.metrics.burnoutRisk);
console.log('Deep work %:', analysis.metrics.deepWorkPercentage + '%');
console.log('Recommendations count:', analysis.recommendations.length);
