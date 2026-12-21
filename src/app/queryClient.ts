import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ApiError } from '../api/errors';

let queryClient: QueryClient;

// a refusal may mean the owner just changed what this user may do: say so,
// then refresh ['me'] so the visible controls catch up without a re-login
function onPermissionError(error: unknown) {
  if (error instanceof ApiError && error.status === 403) {
    toast.error("You don't have permission to do that");
    void queryClient.invalidateQueries({ queryKey: ['me'] });
  }
}

queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.queryKey[0] !== 'me') onPermissionError(error);
    },
  }),
  mutationCache: new MutationCache({ onError: onPermissionError }),
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

export { queryClient };
