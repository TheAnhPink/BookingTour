import axios from "axios"
import axiosClient from "./axiosClient"
import { GioHang } from "../types/gioHangTypes"

export const getGioHang= async()=>{
    const resp= await axiosClient.get<GioHang[]>("/gio-hang")
    return resp.data
}