import axiosClient from './axiosClient';

export interface TinNhanLichSuAi {
  role: 'user' | 'assistant';
  content: string;
}

export interface TourGoiYAi {
  maTour: number;
  tenTour: string;
  diemDen: string;
  giaNguoiLon: number;
  hinhAnhChinh?: string;
  tenLoaiTour?: string;
}

export interface PhanHoiTroLyAi {
  reply: string;
  suggestedTours: TourGoiYAi[];
  yeuCauDangNhap: boolean;
}

export async function apiGuiTinNhanAI(
  noiDung: string,
  lichSu: TinNhanLichSuAi[],
  daDangNhap: boolean,
  tenNguoiDung?: string
): Promise<PhanHoiTroLyAi> {
  const res = await axiosClient.post(
    '/public/ai-chat',
    {
      message: noiDung,
      history: lichSu,
      daDangNhap,
      tenNguoiDung: tenNguoiDung || '',
    },
    { timeout: 20000 }
  );
  return {
    reply: res.data?.reply || '',
    suggestedTours: Array.isArray(res.data?.suggestedTours) ? res.data.suggestedTours : [],
    yeuCauDangNhap: Boolean(res.data?.yeuCauDangNhap),
  };
}
