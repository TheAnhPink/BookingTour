import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Tour } from '../types/tourTypes'

export type CartItem = Tour & {
  soLuong: number
}

type CartState = {
  items: CartItem[]
}

const initialState: CartState = {
  items: [],
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    themVaoGio(state, action: PayloadAction<Tour>) {
      const existing = state.items.find((i) => i.maTour === action.payload.maTour)
      if (existing) {
        existing.soLuong += 1
      } else {
        state.items.push({ ...action.payload, soLuong: 1 })
      }
    },
    xoaKhoiGio(state, action: PayloadAction<number>) {
      state.items = state.items.filter((i) => i.maTour !== action.payload)
    },
    tangSoLuong(state, action: PayloadAction<number>) {
      const item = state.items.find((i) => i.maTour === action.payload)
      if (item) item.soLuong += 1
    },
    giamSoLuong(state, action: PayloadAction<number>) {
      const item = state.items.find((i) => i.maTour === action.payload)
      if (item) {
        if (item.soLuong <= 1) {
          state.items = state.items.filter((i) => i.maTour !== action.payload)
        } else {
          item.soLuong -= 1
        }
      }
    },
    xoaTatCa(state) {
      state.items = []
    },
  },
})

export const { themVaoGio, xoaKhoiGio, tangSoLuong, giamSoLuong, xoaTatCa } = cartSlice.actions
export default cartSlice.reducer
