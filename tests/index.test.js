const { analyzeTimeLogs, DEFAULT_CONFIG, exportToJson, exportToCsv } = require('../src/index');

describe('Time Intelligence Engine', () => {
  test('should analyze time logs and return structured results with recommendations', () => {
    const entries = [];
    const result = analyzeTimeLogs(entries);
    expect(result).toBeDefined();
    expect(result.metrics).toBeDefined();
    expect(result.insights).toBeDefined();
    expect(result.recommendations).toBeDefined();
    expect(Array.isArray(result.recommendations)).toBe(true);
  });

  test('should accept config for thresholds and derive recommendations from insights', () => {
    const entries = [
      // Shallow work to trigger low focus with high threshold override
      { date: '2023-10-01', startTime: '09:00', endTime: '10:00', durationHours: 1, category: 'work' }
    ];
    const customConfig = { thresholds: { deepWorkHigh: 90, deepWorkMedium: 50 } }; // override to make 100%? wait no, 0% deep -> low
    const result = analyzeTimeLogs(entries, customConfig);
    expect(result.recommendations.length).toBeGreaterThan(0);
    // Expect focus rec first for low deep (since % =0 <50)
    expect(result.recommendations[0].category).toBe('focus');
    expect(result.recommendations[0].reason).toContain('deepWorkPercentage');
  });

  test('should expose default config', () => {
    expect(DEFAULT_CONFIG).toBeDefined();
    expect(DEFAULT_CONFIG.thresholds).toBeDefined();
  });

  test('should export analysis to JSON/CSV (transforms only, separate layer)', () => {
    const entries = [{ date: '2023-10-01', startTime: '09:00', endTime: '10:00', category: 'work' }];
    const analysis = analyzeTimeLogs(entries);
    const json = exportToJson(analysis);
    const csv = exportToCsv(analysis);
    expect(json).toContain('"metrics"');
    expect(csv).toContain('metrics_totalHours');
    expect(typeof json).toBe('string');
    expect(typeof csv).toBe('string');
  });

  // TODO: Expand with sample data tests
});
