import test from 'node:test';
import assert from 'node:assert/strict';
import { getCountdownState, padTwoDigits } from './countdown';

const START_ISO = '2026-12-08T10:30:00+07:00';
const END_ISO = '2026-12-08T13:00:00+07:00';

test('getCountdownState computes exact days, hours, minutes, seconds before event', () => {
  const targetMs = Date.parse(START_ISO);
  // 8 days, 12 hours, 35 minutes, 42 seconds before event
  const deltaMs =
    8 * 24 * 60 * 60 * 1000 +
    12 * 60 * 60 * 1000 +
    35 * 60 * 1000 +
    42 * 1000;

  const state = getCountdownState(targetMs - deltaMs, START_ISO, END_ISO);

  assert.equal(state.status, 'upcoming');
  assert.equal(state.days, 8);
  assert.equal(state.hours, 12);
  assert.equal(state.minutes, 35);
  assert.equal(state.seconds, 42);
  assert.equal(state.totalRemainingMs, deltaMs);
});

test('getCountdownState returns ongoing state during the ceremony window', () => {
  const startMs = Date.parse(START_ISO);
  const stateAtStart = getCountdownState(startMs, START_ISO, END_ISO);
  const stateMidEvent = getCountdownState(startMs + 60 * 60 * 1000, START_ISO, END_ISO);

  assert.equal(stateAtStart.status, 'ongoing');
  assert.equal(stateMidEvent.status, 'ongoing');
  assert.equal(stateMidEvent.totalRemainingMs, 0);
});

test('getCountdownState returns ended state once ceremony finishes', () => {
  const endMs = Date.parse(END_ISO);
  const stateAtEnd = getCountdownState(endMs, START_ISO, END_ISO);
  const stateAfter = getCountdownState(endMs + 24 * 60 * 60 * 1000, START_ISO, END_ISO);

  assert.equal(stateAtEnd.status, 'ended');
  assert.equal(stateAfter.status, 'ended');
  assert.equal(stateAfter.days, 0);
});

test('padTwoDigits formats single-digit and multi-digit values safely', () => {
  assert.equal(padTwoDigits(0), '00');
  assert.equal(padTwoDigits(8), '08');
  assert.equal(padTwoDigits(12), '12');
  assert.equal(padTwoDigits(-3), '00');
});
