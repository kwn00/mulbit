/**
 * How far Shift with an arrow and Page Up go when nothing else is said: ten steps, or the whole `range` if that
 * is shorter. Rounded, as 0.07 × 10 has a rest that would take the value off its steps.
 */
export const tenSteps = (step: number, range = Infinity): number => Number(Math.min(step * 10, range).toPrecision(12));
