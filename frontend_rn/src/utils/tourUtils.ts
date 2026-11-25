export function formatDate(dateTuDbs: string): string{
    // 2026-12-20T08:30:00
    const [phanNgay, phanGio]= dateTuDbs.split("T")
    const [nam,thang,ngay]= phanNgay.split("-")
    const gio= phanGio.substring(0,5)

    return `${ngay}/${thang}/${nam} ${gio}`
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