import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  apiLayGioHang,
  apiThemVaoGio,
  apiCapNhatSoLuong,
  apiXoaKhoiGio,
  apiXoaSachGio,
} from '../api/gioHangApi';

export const useGioHang = () => {
  return useQuery({
    queryKey: ['gioHang'],
    queryFn: apiLayGioHang,
  });
};

export const useThemVaoGio = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiThemVaoGio(data),
    onSuccess: () => {
      // đánh dấu dữ liệu dc lưu với khóa giỏ hàng đã cũ, 
      // nó tự gọi use query để fetch lại
      queryClient.invalidateQueries({ queryKey: ['gioHang'] });
    },
  });
};

export const useCapNhatSoLuong = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ maLichKhoiHanh, data }: { maLichKhoiHanh: number; data: any }) =>
      apiCapNhatSoLuong(maLichKhoiHanh, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gioHang'] });
    },
  });
};

export const useXoaKhoiGio = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (maLichKhoiHanh: number) => apiXoaKhoiGio(maLichKhoiHanh),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gioHang'] });
    },
  });
};

export const useXoaSachGio = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: apiXoaSachGio,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gioHang'] });
    },
  });
};
