type SessionTokenGetter = () => Promise<string | null> | string | null;

let getSessionToken: SessionTokenGetter = () => null;

export const registerSessionTokenGetter = (getter: SessionTokenGetter) => {
  getSessionToken = getter;
};

export const readSessionToken = async () => (await getSessionToken()) ?? '';
