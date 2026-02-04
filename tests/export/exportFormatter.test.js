const { exportToJson, exportToCsv } = require('../../src/index');

describe('Export Formatter', () => {
  const sampleAnalysis = {
    metrics: { totalHours: 5, deepWorkPercentage: 60 },
    insights: { focus: { summary: 'Focus test' } },
    recommendations: [{ category: 'focus', message: 'Test rec' }],
    summary: 'Analyzed 1 entries.'
  };

  test('exportToJson returns valid JSON string (with/without pretty)', () => {
    const json = exportToJson(sampleAnalysis);
    const prettyJson = exportToJson(sampleAnalysis, { pretty: true });
    expect(json).toContain('"metrics"');
    expect(prettyJson).toContain('\n  "metrics"');
    expect(() => JSON.parse(json)).not.toThrow();
  });

  test('exportToCsv flattens analysis to CSV string with headers', () => {
    const csv = exportToCsv(sampleAnalysis);
    expect(csv).toContain('metrics_totalHours,metrics_deepWorkPercentage');
    expect(csv).toContain('insights_focus_summary');
    expect(csv.split('\n').length).toBe(2); // header + data row
  });

  test('handles invalid/missing analysis gracefully', () => {
    expect(exportToJson(null)).toBe('{}');
    expect(exportToCsv(null)).toContain('metrics_totalHours');
  });

  test('exportToJson/CSV on empty object', () => {
    const empty = {};
    expect(exportToJson(empty)).toBe('{}');
    const csvEmpty = exportToCsv(empty);
    expect(csvEmpty).toContain('metrics_totalHours'); // fallback headers
    expect(csvEmpty.split('\n').length).toBe(2);
  });

  test('exportToJson/CSV with missing optional sections (no insights, no recs)', () => {
    const partial = {
      metrics: { totalHours: 0 },
      summary: 'No data'
      // no insights/recommendations
    };
    const json = exportToJson(partial);
    const csv = exportToCsv(partial);
    expect(json).toContain('"metrics"');
    expect(json).not.toContain('insights'); // absent keys ok
    expect(csv).toContain('metrics_totalHours');
    expect(csv).not.toContain('insights_'); // no insights prefix
  });

  test('exportToJson/CSV handles deep nested objects', () => {
    const nested = {
      metrics: { recoveryGaps: { avg: 2.5, periods: 3 } },
      insights: { focus: { deepWork: { metric: 'pct', assessment: 'medium' } } }
    };
    const json = exportToJson(nested);
    const csv = exportToCsv(nested);
    expect(json).toContain('"recoveryGaps"');
    expect(csv).toContain('metrics_recoveryGaps_avg,metrics_recoveryGaps_periods');
    expect(csv).toContain('insights_focus_deepWork_assessment');
  });

  test('exportToJson/CSV handles arrays with multiple entries', () => {
    const multi = {
      recommendations: [
        { category: 'focus', message: 'Rec1' },
        { category: 'burnout', message: 'Rec2' }
      ],
      metrics: { daily: [1, 2, 3] } // array in nested
    };
    const json = exportToJson(multi);
    const csv = exportToCsv(multi);
    expect(json).toContain('[{"category":"focus"'); // array serialized
    expect(csv).toContain('recommendations'); // array as JSON cell
    expect(csv).toContain('metrics_daily'); // array key
  });

  test('exportToCsv supports custom options (delimiter, headers, array flatten)', () => {
    const data = { metrics: { hours: 10 }, recs: ['a,b', 'c"d'] }; // has special chars
    // Defaults
    const defaultCsv = exportToCsv(data);
    expect(defaultCsv).toContain('metrics_hours,recs');
    // Custom: semicolon, no headers, arrays as joined (not JSON)
    const customCsv = exportToCsv(data, { delimiter: ';', includeHeaders: false, flattenArrayAsJson: false });
    expect(customCsv).not.toContain('\n'); // no headers = single row
    expect(customCsv).toContain('10;"a,b|c""d"'); // joined array + safe escape (quotes, comma)
  });
});
