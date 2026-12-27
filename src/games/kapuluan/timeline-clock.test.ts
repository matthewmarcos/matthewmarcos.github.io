import { describe, it, expect } from 'vitest';
import source from '../../../public/kapuluan/ui/timeline-clock.js?raw';
import { loadUi, type Timeline } from './load';

const { timelineClock } = loadUi(source);
const event = (id: string, date: string) => ({ id, date, title: id });

/** 100 days, with events on day 10, 10 and 60 */
const days: Timeline = {
  start: '1945-01-01',
  end: '1945-04-11',
  step: 'day',
  events: [event('c', '1945-03-02'), event('a', '1945-01-11'), event('b', '1945-01-11')],
};
const fast = { sweep: 100, dwell: 2 }; // 1 step each second

describe('timeline clock', () => {
  it('counts steps between two dates, leap day included', () => {
    expect(timelineClock(days).last).toBe(100);
    expect(timelineClock({ ...days, start: '1944-02-28', end: '1944-03-01' }).last).toBe(2);
    expect(timelineClock({ ...days, start: '1898', end: '1946', step: 'year' }).last).toBe(48);
    expect(timelineClock({ ...days, start: '1944-10', end: '1945-09', step: 'month' }).last).toBe(
      11,
    );
  });

  it('gives the ISO date and a label for a step', () => {
    const c = timelineClock(days);
    c.seek(33);
    expect(c.iso).toBe('1945-02-03');
    expect(c.labelAt(33, 'en-GB')).toBe('3 Feb 1945');
    const m = timelineClock({ ...days, start: '1944-10', end: '1945-09', step: 'month' });
    expect(m.labelAt(3, 'en-GB')).toBe('Jan 1945');
    const y = timelineClock({ ...days, start: '0050', end: '1946', step: 'year' });
    y.seek(0);
    expect(y.iso).toBe('0050-01-01');
  });

  it('sorts events and joins the ones on the same date', () => {
    const c = timelineClock(days);
    expect(c.stops).toEqual([10, 60]);
    expect(c.current).toEqual([]);
    c.seek(12);
    expect(c.current.map((e) => e.id)).toEqual(['a', 'b']);
  });

  it('drops events that are not in the range', () => {
    const c = timelineClock({
      ...days,
      events: [event('x', '1944-12-31'), event('y', '1950-01-01')],
    });
    expect(c.stops).toEqual([]);
  });

  it('waits at an event, and never jumps over one', () => {
    const c = timelineClock(days, fast);
    c.begin();
    c.advance(9);
    expect(c.step).toBe(9);
    c.advance(2); // 1 second to get to day 10, then 1 second of the wait
    expect(c.position).toBe(10);
    c.advance(1.5); // the last second of the wait, then half a day
    expect(c.position).toBeCloseTo(10.5);
    c.advance(1000);
    expect(c.position).toBe(100);
    expect(c.ended).toBe(true);
  });

  it('stops at each event with the small moves of a real screen', () => {
    for (const dt of [1 / 60, 1 / 120, 0.05]) {
      const c = timelineClock(days);
      const waited = new Set<number>();
      let before = -1;
      for (let i = 0; i < 60 / dt && !c.ended; i++) {
        c.advance(dt);
        if (c.position === before) waited.add(before);
        before = c.position;
      }
      expect([...waited]).toEqual([10, 60]);
    }
  });

  it('moves twice as fast at speed 2', () => {
    const c = timelineClock(days, fast);
    c.speed = 2;
    c.advance(3);
    expect(c.position).toBeCloseTo(6);
  });

  it('starts again after the end', () => {
    const c = timelineClock(days, fast);
    c.seek(100);
    expect(c.ended).toBe(true);
    c.begin();
    expect(c.position).toBe(0);
  });

  it('is not at the end while it waits at an event on the last day', () => {
    const c = timelineClock({ ...days, events: [event('z', '1945-04-11')] }, fast);
    c.advance(100.5);
    expect(c.position).toBe(100);
    expect(c.ended).toBe(false);
    c.advance(2);
    expect(c.ended).toBe(true);
  });

  it('goes to the previous and the next event, then to the ends', () => {
    const c = timelineClock(days);
    c.next();
    expect(c.position).toBe(10);
    c.next();
    c.next();
    expect(c.position).toBe(100);
    c.previous();
    expect(c.position).toBe(60);
    c.previous();
    c.previous();
    expect(c.position).toBe(0);
  });

  it('stays in the range when a link has a wrong date', () => {
    const c = timelineClock(days);
    c.seekIso('2020-01-01');
    expect(c.position).toBe(100);
    c.seekIso('not a date');
    expect(c.position).toBe(100);
  });

  it('goes from event to event with reduced motion', () => {
    const c = timelineClock(days, fast);
    const seen = new Set<number>();
    c.begin();
    for (let i = 0; i < 200 && !c.ended; i++) {
      c.advanceByEvent(0.1);
      seen.add(c.position);
    }
    expect([...seen]).toEqual([0, 10, 60, 100]);
  });
});
