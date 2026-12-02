import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { tourApi } from '../api/tour/tourApi';

export function formatShortTourName(rawName, fallbackDest = '') {
  const text = (rawName || '').trim();
  if (!text) return fallbackDest;
  const afterColon = text.includes(':')
    ? text.split(':').slice(1).join(':').trim()
    : text;
  const withoutDuration = afterColon
    .replace(/\s*\d+\s*(Ngày|Days?|Đêm|N\d+Đ).*$/i, '')
    .trim();
  return withoutDuration || afterColon || fallbackDest;
}

export default function useStyleTours({ phongCach = null, size = 9 } = {}) {
  const { data, isLoading: loading } = useQuery({
    queryKey: ['styleTours', phongCach || 'ALL', size],
    queryFn: async () => {
      const res = await tourApi.getTours({
        ...(phongCach ? { phongCach } : {}),
        trang: 0,
        size,
      });
      const raw = res?.data || {};
      const list = Array.isArray(raw.content)
        ? raw.content
        : Array.isArray(raw)
        ? raw
        : [];
      return {
        tours: list,
        totalElements: typeof raw.totalElements === 'number' ? raw.totalElements : list.length,
      };
    },
    staleTime: 2 * 60 * 1000,
  });

  const tours = data?.tours || [];
  const totalElements = data?.totalElements || 0;

  const heroImage = useMemo(() => {
    const found = tours.find((t) => Boolean(t?.hinhAnhChinh));
    return (
      found?.hinhAnhChinh ||
      'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=80'
    );
  }, [tours]);

  const moments = useMemo(() => {
    return tours
      .map((t) => t?.hinhAnhChinh)
      .filter((img) => Boolean(img))
      .slice(0, 6);
  }, [tours]);

  return { tours, totalElements, loading, heroImage, moments };
}
