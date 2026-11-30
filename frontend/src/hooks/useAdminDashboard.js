import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { adminDashboardApi } from '../api/admin/adminDashboardApi';

export function useAdminDashboard(nam) {
    return useQuery({
        queryKey: ['adminDashboard', nam],
        queryFn: () => adminDashboardApi.getDashboard(nam),
        placeholderData: keepPreviousData,
    });
}
