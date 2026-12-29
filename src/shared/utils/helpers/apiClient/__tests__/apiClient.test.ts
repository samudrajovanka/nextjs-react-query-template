import { afterEach, describe, expect, spyOn, test } from 'bun:test';

import ApiClient, { FetchError } from '..';
import ApiAuthProvider, { BearerAuthStrategy } from '../ApiAuthProvider';

const JSON_HEADERS = { 'content-type': 'application/json' };

const stubFetch = (response: Response) => spyOn(globalThis, 'fetch').mockResolvedValue(response);

const sentRequest = (fetchSpy: ReturnType<typeof stubFetch>) => {
  const [url, init] = fetchSpy.mock.calls[0];

  return { url: String(url), headers: new Headers(init?.headers), body: init?.body };
};

let fetchSpy: ReturnType<typeof stubFetch>;

afterEach(() => fetchSpy.mockRestore());

describe('ApiClient', () => {
  test('resolves a relative base URL and skips empty params', async () => {
    fetchSpy = stubFetch(Response.json([]));
    await new ApiClient({ baseUrl: '/api' }).get('/users', { params: { page: 1, search: undefined } });

    expect(sentRequest(fetchSpy).url).toBe('http://localhost:3000/api/users?page=1');
  });

  test('sends plain objects as JSON', async () => {
    fetchSpy = stubFetch(Response.json({}));
    await new ApiClient({ baseUrl: '/api' }).post('/users', { name: 'Mira' });

    const { headers, body } = sentRequest(fetchSpy);
    expect(headers.get('Content-Type')).toBe('application/json');
    expect(body).toBe('{"name":"Mira"}');
  });

  test('leaves form data untouched so fetch can set the boundary', async () => {
    fetchSpy = stubFetch(Response.json({}));
    const form = new FormData();
    await new ApiClient({ baseUrl: '/api' }).post('/files', form);

    const { headers, body } = sentRequest(fetchSpy);
    expect(headers.has('Content-Type')).toBe(false);
    expect(body).toBe(form);
  });

  test('omits the authorization header without a token', async () => {
    fetchSpy = stubFetch(Response.json({}));
    const authProvider = new ApiAuthProvider({ bearer: new BearerAuthStrategy(() => '') });
    await new ApiClient({ baseUrl: '/api', authProvider, defaultAuthType: 'bearer' }).get('/me');

    expect(sentRequest(fetchSpy).headers.has('Authorization')).toBe(false);
  });

  test('keeps the status when an error body is not valid JSON', async () => {
    fetchSpy = stubFetch(new Response('<html>', { status: 502, headers: JSON_HEADERS }));
    const error = await new ApiClient({ baseUrl: '/api' }).get('/users').catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(FetchError);
    expect(error).toMatchObject({ status: 502, data: '<html>' });
  });
});
