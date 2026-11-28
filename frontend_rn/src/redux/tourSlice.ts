import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { Tour } from "../types/tourTypes";
import axiosClient from "../api/axiosClient";
import { PageResponse } from "../types/apiTypes";

type FetchTourParams = {
  trang?: number;
  size?: number;
  tenTim?: string | null;
  maLoaiTim?: number | null;
  giaMin?: number | null;
  giaMax?: number | null;
  ngayKH?: string | null;
  ngayKT?: string | null;
};

export const fetchTour = createAsyncThunk<PageResponse<Tour>, FetchTourParams>(
  "tour/fetchTour",
  async ({ trang = 0, size = 10, tenTim, maLoaiTim, giaMin, giaMax, ngayKH, ngayKT }) => {
    // Tạo object params, cái nào có giá trị mới gửi
    const params: any = { trang, size };
    if (tenTim) params.tenTim = tenTim;
    if (maLoaiTim != null) params.maLoaiTim = maLoaiTim;
    if (giaMin != null) params.giaMin = giaMin;
    if (giaMax != null) params.giaMax = giaMax;
    if (ngayKH) params.ngayKH = ngayKH;
    if (ngayKT) params.ngayKT = ngayKT;
                                                // axios tự chuyển thành dạng trang=...&
    const resp = await axiosClient.get<PageResponse<Tour>>("/tour", { params });
    return resp.data;
  }
);

const initialState = {
  list: [] as Tour[],
  loading: false,
  tongSoTrang: 0,
};

const tourSlice = createSlice({
  name: "tour",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTour.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTour.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.content;
        state.tongSoTrang = action.payload.totalPages;
      })
      .addCase(fetchTour.rejected, (state) => {
        state.loading = false;
      });
  },
});

export default tourSlice.reducer;