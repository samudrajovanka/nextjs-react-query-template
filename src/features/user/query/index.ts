import { queryOptions, useQuery } from '@tanstack/react-query';

import { getUsers } from '../api';

export const getUsersKey = () => ['users'];

export const usersQueryOptions = () => queryOptions({ queryKey: getUsersKey(), queryFn: getUsers });

export const useUsers = () => useQuery(usersQueryOptions());
