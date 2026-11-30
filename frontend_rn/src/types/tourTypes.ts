import { LichKhoiHanh } from "./lichKhoiHanh";
import { LichTrinh } from "./lichTrinh";

export type Tour={
    maTour: number,
    tenTour: string,
    diemDen: string,
    giaNguoiLon: number,
    hinhAnhChinh: string,
    tenLoaiTour: string
}

export type ChiTietTour= Tour &{
    moTa: string;
    thoiLuong: string;
    phuongTien: string;
    mucDoVanDong: number;
    anhs: string[],
    lichTrinhs: LichTrinh[],
    lichKhoiHanhs: LichKhoiHanh[]
}

export type LoaiTour={
    maLoai: number,
    tenLoai: string,
    moTa?: string,
    maLoaiTour?: number,
    tenLoaiTour?: string
}