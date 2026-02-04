const { calculateMetrics } = require('../../src/metrics/metricCalculator');

describe('Metric Calculator', () => {
  test('should calculate metrics from valid parsed entries', () => {
    const parsedEntries = [
      // Deep work
      { date: '2023-10-01', startTime: '09:00', endTime: '12:00', durationHours: 3, category: 'work', subCategory: 'deep' },
      // Shallow work
      { date: '2023-10-01', startTime: '13:00', endTime: '15:00', durationHours: 2, category: 'work' },
      // Recovery
      { date: '2023-10-01', startTime: '16:00', endTime: '17:00', durationHours: 1, category: 'leisure' },
      // Another day recovery/sleep + work in peak
      { date: '2023-10-02', startTime: '07:00', endTime: '08:00', durationHours: 1, category: 'sleep' },
      { date: '2023-10-02', startTime: '14:00', endTime: '16:00', durationHours: 2, category: 'work' }
    ];
    const metrics = calculateMetrics(parsedEntries);

    expect(metrics).toBeDefined();
    expect(metrics.totalHours).toBe(9);
    expect(metrics.totalWorkHours).toBe(7);
    expect(metrics.deepWorkHours).toBe(3);
    expect(metrics.deepWorkPercentage).toBe(43); // 3/7 *100 rounded
    expect(metrics.recoveryHours).toBe(2);
    expect(metrics.recoveryGaps).toEqual({ averageDailyRecoveryHours: 1, numRecoveryPeriods: 2 });
    expect(metrics.dailyAverages).toEqual({ workHours: 3.5, recoveryHours: 1 });
    expect(metrics.burnoutRisk).toBe('low'); // avg 3.5 <6
    expect(metrics.energyAlignmentScore).toBe(100); // all work in 9-17
    expect(metrics.periodDays).toBe(2);
  });

  test('should handle invalid or empty entries gracefully', () => {
    const invalidEntries = [
      { date: '2023-10-01', durationHours: -1, category: 'work' }, // invalid dur
      { date: '2023-10-01' }, // missing fields
      null,
      'invalid'
    ];
    let metrics = calculateMetrics(invalidEntries);
    expect(metrics.totalHours).toBe(0);
    expect(metrics.burnoutRisk).toBe('low');

    metrics = calculateMetrics([]);
    expect(metrics.totalHours).toBe(0);

    metrics = calculateMetrics(null);
    expect(metrics.totalHours).toBe(0);
  });

  test('should compute recovery gaps and burnout risk based on thresholds', () => {
    const highWorkEntries = [
      // High work: >8 avg/day
      { date: '2023-10-01', startTime: '08:00', endTime: '18:00', durationHours: 10, category: 'work' },
      { date: '2023-10-02', startTime: '08:00', endTime: '18:00', durationHours: 10, category: 'work' }
    ];
    const metrics = calculateMetrics(highWorkEntries);
    expect(metrics.burnoutRisk).toBe('high');
    expect(metrics.recoveryGaps.averageDailyRecoveryHours).toBe(0);
    expect(metrics.recoveryGaps.numRecoveryPeriods).toBe(0);
  });
});
