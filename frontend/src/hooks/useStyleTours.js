import { useState, useEffect, useMemo } from 'react';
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
  const [tours, setTours] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    tourApi
      .getTours({
        ...(phongCach ? { phongCach } : {}),
        trang: 0,
        size,
      })
      .then((res) => {
        if (!active) return;
        const data = res?.data || {};
        const list = Array.isArray(data.content)
          ? data.content
          : Array.isArray(data)
          ? data
          : [];
        setTours(list);
        setTotalElements(
          typeof data.totalElements === 'number' ? data.totalElements : list.length
        );
      })
      .catch((err) => {
        console.error('Lỗi tải dữ liệu tour:', err);
        if (active) {
          setTours([]);
          setTotalElements(0);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [phongCach, size]);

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