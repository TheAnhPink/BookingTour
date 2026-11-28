import { useQuery } from '@tanstack/react-query';
import { LoaiTour } from './../types/tourTypes';
import axiosClient from './axiosClient';

export const getDSLoaiTourAPI= async():Promise<LoaiTour[]> =>{
        const resp= await axiosClient.get("/loai-tour")
        return resp.data
    }