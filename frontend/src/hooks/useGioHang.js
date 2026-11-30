import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { gioHangApi } from '../api/gioHangApi';

export function useGioHang() {
    return useQuery({
        queryKey: ['webGioHang'],
        queryFn: gioHangApi.getGioHang,
    });
}

export function useThemVaoGio() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload) => gioHangApi.themVaoGio(payload),
        onSuccess: (nextData) => {
            queryClient.setQueryData(['webGioHang'], nextData);
            queryClient.invalidateQueries({ queryKey: ['webGioHang'] });
        },
    });
}

export function useCapNhatGioHang() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ maLichKhoiHanh, payload }) => gioHangApi.capNhatSoLuong(maLichKhoiHanh, payload),
        onSuccess: (nextData) => {
            queryClient.setQueryData(['webGioHang'], nextData);
            queryClient.invalidateQueries({ queryKey: ['webGioHang'] });
        },
    });
}

export function useXoaKhoiGio() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (maLichKhoiHanh) => gioHangApi.xoaKhoiGio(maLichKhoiHanh),
        onSuccess: (nextData) => {
            queryClient.setQueryData(['webGioHang'], nextData);
            queryClient.invalidateQueries({ queryKey: ['webGioHang'] });
        },
    });
}

export function useXoaSachGio() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: gioHangApi.xoaSachGio,
        onSuccess: () => {
            queryClient.setQueryData(['webGioHang'], []);
            queryClient.invalidateQueries({ queryKey: ['webGioHang'] });
        },
    });
}
