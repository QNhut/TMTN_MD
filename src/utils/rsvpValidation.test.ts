import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleCalendarUrl,
  buildGoogleMapsUrl,
  normalizeGuestName,
  parseRecipientGroup,
  validateRsvpPayload,
} from './rsvpValidation';

test('normalizeGuestName normalizes Vietnamese diacritics, casing, and whitespace', () => {
  assert.equal(
    normalizeGuestName('  Nguyễn   Thị   Mộng Diễm  '),
    normalizeGuestName('nguyễn thị mộng diễm'),
  );
});

test('validateRsvpPayload rejects empty name and missing attendance', () => {
  const result = validateRsvpPayload({ name: '   ', attendance: '' });
  assert.equal(result.valid, false);
  if (!result.valid) {
    assert.ok(result.errors.name);
    assert.ok(result.errors.attendance);
  }
});

test('validateRsvpPayload rejects overly long messages', () => {
  const result = validateRsvpPayload({
    name: 'Minh Anh',
    attendance: 'attending',
    message: 'a'.repeat(301),
  });
  assert.equal(result.valid, false);
  if (!result.valid) {
    assert.ok(result.errors.message);
  }
});

test('validateRsvpPayload accepts valid attending and declined payloads', () => {
  const attending = validateRsvpPayload({
    name: '  Trần Minh Anh  ',
    attendance: 'attending',
    message: 'Chúc mừng Diễm tốt nghiệp thật rực rỡ nhé!',
  });
  assert.equal(attending.valid, true);
  if (attending.valid) {
    assert.equal(attending.data.name, 'Trần Minh Anh');
    assert.equal(attending.data.normalizedName, 'trần minh anh');
    assert.equal(attending.data.attendance, 'attending');
  }

  const declined = validateRsvpPayload({
    name: 'Hoàng Nam',
    attendance: 'declined',
  });
  assert.equal(declined.valid, true);
  if (declined.valid) {
    assert.equal(declined.data.message, '');
  }
});

test('buildGoogleMapsUrl and buildGoogleCalendarUrl generate valid external links', () => {
  const mapsUrl = buildGoogleMapsUrl('Nhà hát Hòa Bình, 240 đường 3 Tháng 2, TP. Hồ Chí Minh');
  assert.ok(mapsUrl.startsWith('https://www.google.com/maps/search/?'));
  assert.ok(mapsUrl.includes('H%C3%B2a+B%C3%ACnh'));

  const calUrl = buildGoogleCalendarUrl({
    title: 'Lễ Tốt Nghiệp – Nguyễn Thị Mộng Diễm',
    startUtc: '20261208T033000Z',
    endUtc: '20261208T060000Z',
    location: 'Nhà hát Hòa Bình',
    details: 'Chúc mừng tốt nghiệp',
  });
  assert.ok(calUrl.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(calUrl.includes('20261208T033000Z%2F20261208T060000Z'));
});

test('parseRecipientGroup only allows allowlisted keys', () => {
  assert.equal(parseRecipientGroup('ban'), 'ban');
  assert.equal(parseRecipientGroup('CHI'), 'chi');
  assert.equal(parseRecipientGroup('unknown-group'), 'default');
  assert.equal(parseRecipientGroup(null), 'default');
});
