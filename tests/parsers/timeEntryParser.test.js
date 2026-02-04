const { parseTimeEntries } = require('../../src/parsers/timeEntryParser');

describe('Time Entry Parser', () => {
  test('should parse valid time entries and standardize output', () => {
    const rawEntries = [
      {
        date: '2023-10-01',
        startTime: '09:00',
        endTime: '17:00',
        category: 'Work',
        subCategory: 'Deep',
        description: 'Coding'
      },
      {
        date: '2023-10-02',
        startTime: '10:00',
        endTime: '12:30',
        category: 'Exercise'
      }
    ];
    const result = parseTimeEntries(rawEntries);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
    expect(result[0]).toMatchObject({
      id: expect.any(String),
      date: '2023-10-01',
      startTime: '09:00',
      endTime: '17:00',
      durationHours: 8,
      category: 'work',
      subCategory: 'deep',
      description: 'Coding'
    });
    expect(result[1].durationHours).toBe(2.5);
  });

  test('should filter out invalid entries', () => {
    const rawEntries = [
      // Valid
      { date: '2023-10-01', startTime: '09:00', endTime: '17:00', category: 'work' },
      // Invalid date
      { date: 'invalid-date', startTime: '09:00', endTime: '17:00', category: 'work' },
      // Invalid times (end before start)
      { date: '2023-10-02', startTime: '17:00', endTime: '09:00', category: 'work' },
      // Invalid time format
      { date: '2023-10-03', startTime: '9:0', endTime: '17:00', category: 'work' },
      // Missing required fields
      { date: '2023-10-04', startTime: '09:00', category: 'work' },
      // Non-object entry
      null,
      // Invalid time (hours >23)
      { date: '2023-10-05', startTime: '25:00', endTime: '26:00', category: 'work' }
    ];
    const result = parseTimeEntries(rawEntries);
    expect(result.length).toBe(1);
    expect(result[0].date).toBe('2023-10-01');
  });

  test('should handle empty or non-array input', () => {
    expect(parseTimeEntries([])).toEqual([]);
    expect(parseTimeEntries(null)).toEqual([]);
    expect(parseTimeEntries('invalid')).toEqual([]);
  });
});
