import { createSlice } from "@reduxjs/toolkit";

const KEY = "plinth_cart";
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};
const save = (items) => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} };

const slice = createSlice({
  name: "cart",
  initialState: { items: read() },
  reducers: {
    addItem: (s, { payload }) => {
      const found = s.items.find((i) => i._id === payload._id);
      if (found) found.qty = Math.min(found.qty + (payload.qty || 1), payload.stock);
      else s.items.push({ ...payload, qty: payload.qty || 1 });
      save(s.items);
    },
    setQty: (s, { payload: { id, qty } }) => {
      const it = s.items.find((i) => i._id === id);
      if (it) it.qty = Math.max(1, Math.min(qty, it.stock));
      save(s.items);
    },
    removeItem: (s, { payload }) => { s.items = s.items.filter((i) => i._id !== payload); save(s.items); },
    clearCart: (s) => { s.items = []; save([]); },
  },
});

export const { addItem, setQty, removeItem, clearCart } = slice.actions;
export default slice.reducer;
