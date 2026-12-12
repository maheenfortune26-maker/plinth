import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import http from "../api/http";

export const loadUser = createAsyncThunk("auth/load", async () => {
  try {
    const { data } = await http.get("/auth/me");
    return data;
  } catch {
    return { user: null, shop: null };
  }
});

const slice = createSlice({
  name: "auth",
  initialState: { user: null, shop: null, loading: true },
  reducers: {
    setUser: (s, { payload }) => {
      s.user = payload.user ?? payload;
      if (payload.shop !== undefined) s.shop = payload.shop;
    },
    setShop: (s, { payload }) => { s.shop = payload; },
    clearUser: (s) => { s.user = null; s.shop = null; },
  },
  extraReducers: (b) => {
    b.addCase(loadUser.fulfilled, (s, { payload }) => {
      s.user = payload.user;
      s.shop = payload.shop;
      s.loading = false;
    });
  },
});

export const { setUser, setShop, clearUser } = slice.actions;
export default slice.reducer;
