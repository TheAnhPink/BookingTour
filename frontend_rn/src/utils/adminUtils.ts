// Các hàm dùng chung cho khu vực quản trị

export function parseAdminError(err: any, fallback = 'Có lỗi xảy ra, vui lòng thử lại.') {
  const status = err?.response?.status;
  const data = err?.response?.data;

  if (status === 401) {
    return { fieldErrors: {} as Record<string, string>, message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' };
  }
  if (status === 403) {
    return { fieldErrors: {} as Record<string, string>, message: 'Bạn không có quyền Quản trị viên.' };
  }

  if (status === 400 && data && typeof data === 'object' && !data.message && !data.error) {
    const mapped: Record<string, string> = { ...data };
    if (mapped.du18Tuoi && !mapped.ngaySinh) mapped.ngaySinh = mapped.du18Tuoi;
    if (mapped.ngayKetThucHopLe && !mapped.ngayKetThuc) mapped.ngayKetThuc = mapped.ngayKetThucHopLe;
    if (mapped.giaTriGiamHopLe && !mapped.giaTriGiam) mapped.giaTriGiam = mapped.giaTriGiamHopLe;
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

  return { fieldErrors: {} as Record<string, string>, message };
}

export function formatCurrency(value: any): string {
  if (value === null || value === undefined || value === '') return '0 đ';
  return `${Number(value).toLocaleString('vi-VN')} đ`;
}

export function formatCompactVnd(value: any): string {
  const n = Number(value || 0);
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} tỷ`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} tr`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return `${n} đ`;
}

export function formatDateOnly(value: any): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('vi-VN');
}

export function formatDateTime(value: any): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
