import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { adminPromotionApi } from '../api/admin/adminPromotionApi';

export function parseAdminPromotionError(err, fallback = 'Có lỗi xảy ra, vui lòng thử lại.') {
    const status = err?.response?.status;
    const data = err?.response?.data;

    if (status === 401) {
        return { fieldErrors: {}, message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' };
    }
    if (status === 403) {
        return { fieldErrors: {}, message: 'Bạn không có quyền Quản trị viên để thực hiện thao tác này.' };
    }

    if (status === 400 && data && typeof data === 'object' && !data.message && !data.error) {
        const mapped = { ...data };
        if (mapped.ngayKetThucHopLe && !mapped.ngayKetThuc) {
            mapped.ngayKetThuc = mapped.ngayKetThucHopLe;
        }
        if (mapped.giaTriGiamHopLe && !mapped.giaTriGiam) {
            mapped.giaTriGiam = mapped.giaTriGiamHopLe;
        }
        return {
            fieldErrors: mapped,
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

export function useAdminPromotions(params) {
    return useQuery({
        queryKey: ['adminPromotions', params],
        queryFn: () => adminPromotionApi.getPromotions(params),
        placeholderData: keepPreviousData,
    });
}

export function useCreateAdminPromotion() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload) => adminPromotionApi.createPromotion(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminPromotions'] });
        },
    });
}

export function useUpdateAdminPromotion() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ maKhuyenMai, payload }) => adminPromotionApi.updatePromotion(maKhuyenMai, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminPromotions'] });
        },
    });
}

export function useToggleAdminPromotionStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (maKhuyenMai) => adminPromotionApi.toggleStatus(maKhuyenMai),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminPromotions'] });
        },
    });
}

export function useDeleteAdminPromotion() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (maKhuyenMai) => adminPromotionApi.deletePromotion(maKhuyenMai),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminPromotions'] });
        },
    });
}
