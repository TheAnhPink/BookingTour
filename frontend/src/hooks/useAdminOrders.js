import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { adminOrderApi } from '../api/admin/adminOrderApi';

export function parseAdminOrderError(err, fallback = 'Có lỗi xảy ra, vui lòng thử lại.') {
    const status = err?.response?.status;
    const data = err?.response?.data;

    if (status === 401) {
        return { fieldErrors: {}, message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' };
    }
    if (status === 403) {
        return { fieldErrors: {}, message: 'Bạn không có quyền Quản trị viên để thực hiện thao tác này.' };
    }

    if (status === 400 && data && typeof data === 'object' && !data.message && !data.error) {
        return {
            fieldErrors: { ...data },
            message: 'Vui lòng kiểm tra lại các trường bị báo lỗi bên dưới.',
        };
    }

    const message =
        data?.message ||
        (typeof data === 'string' && data.trim() ? data : null) ||
        err?.message ||
        fallback;

    return { fieldErrors: {}, message };
}

export function useAdminOrders(params) {
    return useQuery({
        queryKey: ['adminOrders', params],
        queryFn: () => adminOrderApi.getOrders(params),
        placeholderData: keepPreviousData,
    });
}

export function useAdminOrderDetail(maDonHang, enabled = true) {
    return useQuery({
        queryKey: ['adminOrderDetail', maDonHang],
        queryFn: () => adminOrderApi.getOrderDetail(maDonHang),
        enabled: Boolean(maDonHang) && enabled,
    });
}

export function useCancelAdminOrder() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ maDonHang, payload }) => adminOrderApi.cancelOrder(maDonHang, payload),
        onSuccess: (_, { maDonHang }) => {
            queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
            queryClient.invalidateQueries({ queryKey: ['adminOrderDetail', maDonHang] });
        },
    });
}

export function useConfirmRefundOrder() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (maDonHang) => adminOrderApi.confirmRefund(maDonHang),
        onSuccess: (_, maDonHang) => {
            queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
            queryClient.invalidateQueries({ queryKey: ['adminOrderDetail', maDonHang] });
        },
    });
}
