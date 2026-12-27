/** The Kapuluan files in public/ are classic scripts with no build step. This runs one against a stand-in window. */
export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
}
export interface Timeline {
  start: string;
  end: string;
  step: 'day' | 'month' | 'year';
  events: TimelineEvent[];
}
export interface Clock {
  last: number;
  stops: number[];
  position: number;
  step: number;
  iso: string;
  ended: boolean;
  speed: number;
  current: TimelineEvent[];
  labelAt(i: number, locale?: string): string;
  seek(p: number): void;
  seekIso(iso: string): void;
  next(): void;
  previous(): void;
  begin(): void;
  advance(dt: number): void;
  advanceByEvent(dt: number): void;
}
interface Ui {
  timelineClock(t: Timeline, o?: { sweep?: number; dwell?: number }): Clock;
}

export function loadUi(source: string): Ui {
  const win: { Kapuluan?: { ui: Ui } } = {};
  new Function('window', source)(win);
  return win.Kapuluan!.ui;
}
