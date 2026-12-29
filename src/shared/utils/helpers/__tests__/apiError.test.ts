import { describe, expect, test } from 'bun:test';

import { FetchError } from '../apiClient';
import { getErrorMessage, getValidationMessages, isConflictError, isNotFoundError } from '../apiError';

const fetchError = (status: number, data: unknown) => new FetchError('Request failed', status, data);

describe('getErrorMessage', () => {
  test('returns the API message for client errors', () => {
    expect(getErrorMessage(fetchError(400, { message: 'Pick a shorter name', type: 'VALIDATION' }))).toBe(
      'Pick a shorter name'
    );
  });

  test('hides server errors behind the fallback', () => {
    expect(getErrorMessage(fetchError(500, { message: 'db down', type: 'SERVER' }), 'Try again')).toBe('Try again');
    expect(getErrorMessage(fetchError(400, { message: 'oops', type: 'SERVER' }), 'Try again')).toBe('Try again');
  });

  test('falls back for unknown errors', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('Something went wrong. Try again in a moment.');
    expect(getErrorMessage(fetchError(400, 'not json'))).toBe('Something went wrong. Try again in a moment.');
  });
});

describe('getValidationMessages', () => {
  test('maps validation issues by path', () => {
    const error = fetchError(400, {
      message: 'Some fields need attention',
      type: 'VALIDATION',
      validations: [
        { path: 'username', message: 'Choose a username' },
        { path: 'displayName', message: 'Add a display name' }
      ]
    });

    expect(getValidationMessages(error)).toEqual({
      username: 'Choose a username',
      displayName: 'Add a display name'
    });
  });

  test('accepts validations already keyed by path', () => {
    const error = fetchError(400, { message: 'Invalid', type: 'VALIDATION', validations: { name: 'Required' } });

    expect(getValidationMessages(error)).toEqual({ name: 'Required' });
  });

  test('returns an empty object without validations', () => {
    expect(getValidationMessages(new Error('boom'))).toEqual({});
  });
});

describe('status helpers', () => {
  test('detect 404 and 409', () => {
    expect(isNotFoundError(fetchError(404, {}))).toBe(true);
    expect(isConflictError(fetchError(409, {}))).toBe(true);
    expect(isNotFoundError(fetchError(409, {}))).toBe(false);
  });
});
