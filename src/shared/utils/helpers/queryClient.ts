import { QueryClient, type QueryClientConfig } from '@tanstack/react-query';
import { cache } from 'react';
import { FetchError } from './apiClient';

const STALE_TIME = 1000 * 60 * 5;

export const queryClientConfig: QueryClientConfig = {
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: STALE_TIME,
      retry: (failureCount, error) => {
        if (error instanceof FetchError && error.status >= 400 && error.status < 500) {
          return false;
        }

        if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
          return failureCount < 2;
        }

        return false;
      }
    }
  }
};

export const getQueryClient = cache(() => new QueryClient(queryClientConfig));
