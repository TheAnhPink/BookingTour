import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { adminTourApi } from '../api/admin/adminTourApi';

// Helper phân tích lỗi từ Backend (phân biệt lỗi @Valid từng field vs lỗi chung)
export function parseApiError(err, fallback = 'Có lỗi xảy ra, vui lòng thử lại.') {
    const status = err?.response?.status;
    const data = err?.response?.data;

    if (status === 401) {
        return { fieldErrors: {}, message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' };
    }
    if (status === 403) {
        return { fieldErrors: {}, message: 'Bạn không có quyền Quản trị viên để thực hiện thao tác này.' };
    }

    // Lỗi @Valid từ GlobalExceptionHandler trả về Map<String, String>
    if (status === 400 && data && typeof data === 'object' && !data.message && !data.error) {
        return {
            fieldErrors: data,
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

// ===== TOUR =====
export function useAdminTours(params) {
    return useQuery({
        queryKey: ['adminTours', params],
        queryFn: () => adminTourApi.getTours(params),
        placeholderData: keepPreviousData,
    });
}

export function useAdminLoaiTours() {
    return useQuery({
        queryKey: ['adminLoaiTours'],
        queryFn: adminTourApi.getLoaiTours,
        staleTime: 5 * 60 * 1000,
    });
}

export function useSaveAdminTour() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ maTour, payload }) =>
            maTour ? adminTourApi.updateTour(maTour, payload) : adminTourApi.createTour(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminTours'] });
        },
    });
}

export function useDeleteAdminTour() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (maTour) => adminTourApi.deleteTour(maTour),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminTours'] });
        },
    });
}

// ===== LỊCH TRÌNH =====
export function useAdminLichTrinhs(maTour) {
    return useQuery({
        queryKey: ['adminLichTrinhs', maTour],
        queryFn: () => adminTourApi.getLichTrinhs(maTour),
        enabled: Boolean(maTour),
    });
}

export function useSaveLichTrinh(maTour) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ maLichTrinh, payload }) =>
            maLichTrinh
                ? adminTourApi.updateLichTrinh(maLichTrinh, payload)
                : adminTourApi.createLichTrinh(maTour, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminLichTrinhs', maTour] });
        },
    });
}

export function useDeleteLichTrinh(maTour) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (maLichTrinh) => adminTourApi.deleteLichTrinh(maLichTrinh),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminLichTrinhs', maTour] });
        },
    });
}

// ===== LỊCH KHỞI HÀNH & KHÁCH SẠN =====
export function useAdminLichKhoiHanhs(maTour) {
    return useQuery({
        queryKey: ['adminLichKhoiHanhs', maTour],
        queryFn: () => adminTourApi.getLichKhoiHanhs(maTour),
        enabled: Boolean(maTour),
    });
}

export function useAdminKhachSans() {
    return useQuery({
        queryKey: ['adminKhachSans'],
        queryFn: adminTourApi.getKhachSans,
        staleTime: 5 * 60 * 1000,
    });
}

export function useSaveLichKhoiHanh(maTour) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ maLichKhoiHanh, payload }) =>
            maLichKhoiHanh
                ? adminTourApi.updateLichKhoiHanh(maLichKhoiHanh, payload)
                : adminTourApi.createLichKhoiHanh(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminLichKhoiHanhs', maTour] });
        },
    });
}

export function useDeleteLichKhoiHanh(maTour) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (maLichKhoiHanh) => adminTourApi.deleteLichKhoiHanh(maLichKhoiHanh),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminLichKhoiHanhs', maTour] });
        },
    });
}

// ===== UPLOAD ẢNH =====
export function useUploadImage() {
    return useMutation({
        mutationFn: (file) => adminTourApi.uploadImage(file),
    });
}

export function useDeleteUploadedImage() {
    return useMutation({
        mutationFn: (url) => adminTourApi.deleteUploadedImage(url),
    });
}
