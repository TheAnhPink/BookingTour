import { useQuery } from '@tanstack/react-query';

export default function useFetch(apiFunction, queryKey) {
    const key = Array.isArray(queryKey)
        ? queryKey
        : queryKey
            ? [queryKey]
            : ['useFetch', apiFunction?.name || 'default'];

    const { data = null, isLoading: loading, error, refetch } = useQuery({
        queryKey: key,
        queryFn: async () => {
            const res = await apiFunction();
            return res?.data;
        },
        staleTime: 60 * 1000,
    });

    return { data, loading, error, refetch };
}
