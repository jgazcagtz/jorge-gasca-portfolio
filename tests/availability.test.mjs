import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyAvailability } from '../scripts/lib/availability.mjs';

for (const [expected, statuses] of Object.entries({
  PASS: [200, 204], BROKEN: [404, 410], UNCONFIRMED: [0, 301, 401, 403, 408, 429, 500, 503],
})) {
  test(`availability classification: ${expected}`, () => {
    for (const status of statuses) assert.equal(classifyAvailability(status), expected, String(status));
  });
}
