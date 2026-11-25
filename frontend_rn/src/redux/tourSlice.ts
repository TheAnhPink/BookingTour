import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { Tour } from "../types/tourTypes";
import axiosClient from "../api/axiosClient";
import { PageResponse } from "../types/apiTypes";

export const fetchTour= createAsyncThunk<Tour[]>(
    "tour/fetchTour",
    async()=>{
        const resp= await axiosClient.get<PageResponse<Tour>>("/tour")
        return resp.data.content
    }
)


const initialState={
    list: []as Tour[],
    loading: false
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
            state.list= action.payload
        })
        .addCase(fetchTour.rejected, (state)=>{
            state.loading= false
        })
    }
})

export default tourSlice.reducer