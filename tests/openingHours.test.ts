import { describe, expect, it } from 'vitest';
import { formatOpeningStatus, getOpeningStatus } from '../shared/utils/openingHours';


const HOURS = {
  mon: [['09:00', '18:00']],
  tue: [['09:00', '18:00']],
  sat: [['10:00', '14:00']],
} as Record<string, [string, string][]>;

// Луанда живёт по UTC+1 круглый год; 2026-12-14 - понедельник
describe('getOpeningStatus', () => {
  it('считает по времени Луанды, а не по UTC', () => {
    expect(getOpeningStatus(HOURS, new Date('2026-12-14T08:30:00Z'))).toEqual({ isOpen: true, until: '18:00' });
    expect(getOpeningStatus(HOURS, new Date('2026-12-14T07:30:00Z'))).toEqual({ isOpen: false, opensAt: '09:00', opensDay: 'hoje' });
  });

  it('после закрытия называет завтра', () => {
    expect(getOpeningStatus(HOURS, new Date('2026-12-14T19:00:00Z'))).toEqual({ isOpen: false, opensAt: '09:00', opensDay: 'amanhã' });
  });

  it('полночь по UTC в Луанде уже следующий день', () => {
    expect(getOpeningStatus(HOURS, new Date('2026-12-14T23:30:00Z'))).toEqual({ isOpen: false, opensAt: '09:00', opensDay: 'hoje' });
  });

  it('через несколько дней называет день недели', () => {
    expect(formatOpeningStatus(getOpeningStatus(HOURS, new Date('2026-12-15T19:00:00Z')))).toBe('Fechado · abre sábado às 10:00');
  });

  it('без расписания просто закрыто', () => {
    expect(formatOpeningStatus(getOpeningStatus(null, new Date('2026-12-14T10:00:00Z')))).toBe('Fechado');
  });
});
