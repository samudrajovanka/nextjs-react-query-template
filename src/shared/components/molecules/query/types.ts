import type { ReactNode } from 'react';

export type QueryState<T> = {
  data: T | undefined;
  error: unknown;
  isPending: boolean;
  isFetching: boolean;
  isError: boolean;
  refetch: () => unknown;
};

export type QueryHandlingProps<T> = {
  queryResult: QueryState<T>;
  render: (data: T) => ReactNode;
  renderLoading?: ReactNode;
  renderError?: ReactNode | ((error: unknown, retry: () => void) => ReactNode);
  renderEmpty?: ReactNode;
  renderNotFound?: ReactNode;
  renderForbidden?: ReactNode;
  renderIdle?: ReactNode;
  bypassForbidden?: boolean;
  keepDataOnError?: boolean;
  checkEmpty?: (data: T) => boolean;
};
