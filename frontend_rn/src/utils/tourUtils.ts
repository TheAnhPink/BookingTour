export function formatDate(dateTuDbs?: string | null): string {
    if (!dateTuDbs) return "";
    // Hỗ trợ cả "2026-12-20T08:30:00" (LocalDateTime) và "2026-12-20" (LocalDate)
    const [phanNgay, phanGio] = String(dateTuDbs).trim().split(/[T ]/);
    const parts = phanNgay.split("-");
    if (parts.length !== 3) return String(dateTuDbs);
    const [nam, thang, ngay] = parts;
    if (phanGio) {
        const gio = phanGio.substring(0, 5);
        return `${ngay}/${thang}/${nam} ${gio}`;
    }
    return `${ngay}/${thang}/${nam}`;
}

export function formatPrice(giaCu: number) :string{
    if(giaCu==null || isNaN(giaCu)) return "0 đ"
    const giaMoiFormat=giaCu.toLocaleString("vi-VN")
    return `${giaMoiFormat} đ`
}

export function formatChoNgoi(soCho: number): string{
    if(soCho==null || isNaN(soCho) || soCho<=0) return "Hết chỗ"
    if(soCho >0 && soCho <=3) return `Chỉ còn ${soCho} chỗ`
    return `Còn ${soCho}`
}