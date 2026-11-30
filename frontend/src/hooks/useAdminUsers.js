import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { adminUserApi } from '../api/admin/adminUserApi';

export function parseAdminUserError(err, fallback = 'Có lỗi xảy ra, vui lòng thử lại.') {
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
        const mapped = { ...data };
        if (mapped.du18Tuoi && !mapped.ngaySinh) {
            mapped.ngaySinh = mapped.du18Tuoi;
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

export function useAdminUsers(params) {
    return useQuery({
        queryKey: ['adminUsers', params],
        queryFn: () => adminUserApi.getUsers(params),
        placeholderData: keepPreviousData,
    });
}

export function useCreateAdminUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload) => adminUserApi.createUser(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
        },
    });
}

export function useUpdateAdminUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ maNguoiDung, payload }) => adminUserApi.updateUser(maNguoiDung, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
        },
    });
}

export function useToggleAdminUserStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (maNguoiDung) => adminUserApi.toggleStatus(maNguoiDung),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
        },
    });
}

export function useDeleteAdminUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (maNguoiDung) => adminUserApi.deleteUser(maNguoiDung),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
        },
    });
}
