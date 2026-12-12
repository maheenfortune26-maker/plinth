import { createSlice } from "@reduxjs/toolkit";

const KEY = "plinth_wishlist";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const save = (items) => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} };

const slice = createSlice({
  name: "wishlist",
  initialState: { items: read() },
  reducers: {
    toggleWish: (s, { payload }) => {
      const i = s.items.findIndex((p) => p._id === payload._id);
      if (i >= 0) s.items.splice(i, 1);
      else s.items.push(payload);
      save(s.items);
    },
  },
});

export const { toggleWish } = slice.actions;
export default slice.reducer;
