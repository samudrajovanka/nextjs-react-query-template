import { FetchError } from '@/shared/utils/helpers/apiClient';
import { getErrorMessage } from '@/shared/utils/helpers/apiError';

import type { QueryHandlingProps } from './types';

const QueryHandling = <T,>({
  queryResult,
  render,
  bypassForbidden = true,
  keepDataOnError = true,
  ...props
}: QueryHandlingProps<T>) => {
  const { data, error, isPending, isFetching, isError } = queryResult;

  if (data !== undefined && (!isError || keepDataOnError)) {
    if (props.checkEmpty?.(data) && props.renderEmpty !== undefined) {
      return props.renderEmpty;
    }

    return render(data);
  }

  if (isError) {
    const status = error instanceof FetchError ? error.status : undefined;

    if (status === 404) {
      return props.renderNotFound ?? <p>Data not found</p>;
    }

    if (status === 403 && !bypassForbidden) {
      return props.renderForbidden ?? <p>Access forbidden</p>;
    }

    if (typeof props.renderError === 'function') {
      return props.renderError(error, () => {
        queryResult.refetch();
      });
    }

    return props.renderError ?? <p className="text-destructive">{getErrorMessage(error)}</p>;
  }

  if (isPending && !isFetching) {
    return props.renderIdle ?? null;
  }

  return props.renderLoading !== undefined ? props.renderLoading : <p>Loading...</p>;
};

export default QueryHandling;
