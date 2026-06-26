import type { MathProblem, MasteryIndex, TelemetryEvent } from '../types';

const normalize = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[{}()[\]\s]/g, '')
    .replace(/∩/g, 'intersection')
    .replace(/∪/g, 'union');

const sortedTokenString = (value: string) =>
  normalize(value)
    .split(',')
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
    .join(',');

export const isCorrectAnswer = (problem: MathProblem, answer: string): boolean => {
  const expected = normalize(problem.answer);
  const received = normalize(answer);
  if (problem.kind === 'set' || received.includes(',')) {
    return sortedTokenString(answer) === sortedTokenString(problem.answer);
  }
  const expectedNumber = Number(expected);
  const receivedNumber = Number(received);
  if (Number.isFinite(expectedNumber) && Number.isFinite(receivedNumber)) {
    return Math.abs(expectedNumber - receivedNumber) < 0.01;
  }
  return received === expected;
};

export const gcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const r = x % y;
    x = y;
    y = r;
  }
  return x;
};

export const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);

export const polynomialValue = (coefficients: number[], x: number): number =>
  coefficients.reduce((acc, coefficient) => acc * x + coefficient, 0);

export const solveLinearPair = (a1: number, b1: number, c1: number, a2: number, b2: number, c2: number) => {
  const determinant = a1 * b2 - a2 * b1;
  if (determinant === 0) {
    return null;
  }
  return {
    x: (c1 * b2 - c2 * b1) / determinant,
    y: (a1 * c2 - a2 * c1) / determinant
  };
};

export const discriminant = (a: number, b: number, c: number): number => b * b - 4 * a * c;

export const apNth = (a: number, d: number, n: number): number => a + (n - 1) * d;

export const apSum = (a: number, d: number, n: number): number => (n / 2) * (2 * a + (n - 1) * d);

export const distance = (x1: number, y1: number, x2: number, y2: number): number =>
  Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);

export const buildMastery = (events: TelemetryEvent[]): MasteryIndex =>
  events.reduce<MasteryIndex>((acc, event) => {
    const key = `world-${event.worldId}`;
    const current = acc[key] ?? { attempts: 0, correct: 0, averageLatencyMs: 0 };
    const attempts = current.attempts + 1;
    acc[key] = {
      attempts,
      correct: current.correct + (event.correct ? 1 : 0),
      averageLatencyMs: Math.round((current.averageLatencyMs * current.attempts + event.latencyMs) / attempts)
    };
    return acc;
  }, {});

export const conceptMasteryPercent = (mastery?: { attempts: number; correct: number }): number =>
  mastery && mastery.attempts > 0 ? Math.round((mastery.correct / mastery.attempts) * 100) : 0;
