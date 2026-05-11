import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Customer {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  photo?: string;
  location: string;
  productId: number;
  premiumPaid: number;
}

interface CustomerState {
  customers: Customer[];
  loading: boolean;
  error: string | null;
}

const initialState: CustomerState = {
  customers: [],
  loading: false,
  error: null,
};

const customerSlice = createSlice({
  name: 'customer',
  initialState,
  reducers: {
    setCustomers(state, action: PayloadAction<Customer[]>) {
      state.customers = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const { setCustomers, setLoading, setError } = customerSlice.actions;
export const customerReducer = customerSlice.reducer;
