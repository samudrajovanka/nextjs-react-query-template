import { dehydrate, HydrationBoundary, noop } from '@tanstack/react-query';

import { HomePage } from '@/features/home';
import { usersQueryOptions } from '@/features/user';
import { getQueryClient } from '@/shared/utils/helpers/queryClient';
import generateMetadata from '@/shared/utils/metadata';

export const metadata = generateMetadata({ title: 'Home' }, { withSuffix: true });

const HomeRoute = async () => {
  const queryClient = getQueryClient();

  await queryClient.query(usersQueryOptions()).catch(noop);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomePage />
    </HydrationBoundary>
  );
};

export default HomeRoute;
