import app from '@/shared/config/app';

import ApiClient from '.';
import ApiAuthProvider, { BearerAuthStrategy } from './ApiAuthProvider';
import { readSessionToken } from './sessionToken';

const authProvider = new ApiAuthProvider({
  bearer: new BearerAuthStrategy(readSessionToken)
});

const mainApiClient = new ApiClient({
  baseUrl: app.api.baseUrl,
  authProvider,
  defaultAuthType: 'bearer'
});

export default mainApiClient;
