export const setsOwnContentType = (body: unknown): body is FormData | URLSearchParams | Blob | ArrayBuffer =>
  body instanceof FormData || body instanceof URLSearchParams || body instanceof Blob || body instanceof ArrayBuffer;

export const serializeBody = (body: unknown): BodyInit | undefined => {
  if (body === undefined || body === null) return undefined;
  if (typeof body === 'string' || setsOwnContentType(body)) return body;

  return JSON.stringify(body);
};

export const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();

  if (!text || !response.headers.get('content-type')?.includes('json')) {
    return text;
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    if (response.ok) throw error;

    return text;
  }
};
