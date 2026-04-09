import { create } from 'zustand'

export const useDeerStore = create((set) => ({
  deer: [],
  loading: false,
  error: null,
  setDeer: (deer) => set({ deer }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}))

export const useProductStore = create((set) => ({
  products: [],
  loading: false,
  error: null,
  setProducts: (products) => set({ products }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}))

export const useCustomerStore = create((set) => ({
  customers: [],
  loading: false,
  error: null,
  setCustomers: (customers) => set({ customers }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}))

export const useSaleStore = create((set) => ({
  sales: [],
  loading: false,
  error: null,
  setSales: (sales) => set({ sales }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}))
