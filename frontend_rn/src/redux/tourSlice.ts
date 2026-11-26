import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { Tour } from "../types/tourTypes";
import axiosClient from "../api/axiosClient";
import { PageResponse } from "../types/apiTypes";

export const fetchTour= createAsyncThunk<PageResponse<Tour>,{trang?: number, size?: number}>(
    "tour/fetchTour",
    async({trang=0,size=10})=>{
        const resp= await axiosClient.get<PageResponse<Tour>>(`/tour?page=${trang}&size=${size}`)
        return resp.data
    }
)


const initialState={
    list: []as Tour[],
    loading: false,
    tongSoTrang: 0
}

const tourSlice= createSlice({
    name:"tour",
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder.addCase(fetchTour.pending, (state)=>{
            state.loading= true
        })
        .addCase(fetchTour.fulfilled,(state, action)=>{
            state.loading= false
            state.list= action.payload.content
            state.tongSoTrang= action.payload.totalPages
        })
        .addCase(fetchTour.rejected, (state)=>{
            state.loading= false
        })
    }
})

export default tourSlice.reducer