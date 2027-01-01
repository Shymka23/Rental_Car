import test from 'node:test';
import assert from 'node:assert/strict';
import { zodResolver } from '@hookform/resolvers/zod';
import { bookingSchema } from '../src/lib/booking-schema.ts';

const valid = { name: 'Test Driver', email: 'driver@example.org',
  rentalPeriod: { from: new Date('2027-01-03T00:00:00Z'), to: new Date('2027-01-05T00:00:00Z') } };

test('valid booking schema remains accepted after Zod upgrade', () => {
  assert.equal(bookingSchema.safeParse(valid).success, true);
});

test('missing rental dates, reversed dates and malformed email are rejected', () => {
  const cases = [
    { ...valid, rentalPeriod: {} },
    { ...valid, rentalPeriod: { from: valid.rentalPeriod.to, to: valid.rentalPeriod.from } },
    { ...valid, email: 'malformed@@example.org' },
    { ...valid, name: '' },
  ];
  for (const input of cases) assert.equal(bookingSchema.safeParse(input).success, false);
});

test('React Hook Form resolver accepts valid booking and reports invalid fields', async () => {
  const resolver = zodResolver(bookingSchema);
  const options = { criteriaMode: 'firstError', fields: {}, shouldUseNativeValidation: false };
  const accepted = await resolver(valid, {}, options);
  assert.deepEqual(accepted.errors, {});
  assert.equal(accepted.values.email, valid.email);
  const rejected = await resolver({ ...valid, email: 'bad', rentalPeriod: {} }, {}, options);
  assert.ok(rejected.errors.email);
  assert.ok(rejected.errors.rentalPeriod);
  assert.deepEqual(rejected.values, {});
});
