import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Claim {
  id: string;
  type: string;
  description: string;
  amount: number;
  status: 'pending' | 'processing' | 'approved' | 'rejected';
  submittedAt: string;
  userEmail?: string;
}

interface ClaimsState {
  claims: Claim[];
  loading: boolean;
  error: string | null;
}

const initialState: ClaimsState = {
  claims: [],
  loading: false,
  error: null,
};

const claimsSlice = createSlice({
  name: 'claims',
  initialState,
  reducers: {
    setClaims(state, action: PayloadAction<Claim[]>) {
      state.claims = action.payload;
    },
    addClaim(state, action: PayloadAction<Claim>) {
      state.claims.unshift(action.payload);
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const { setClaims, addClaim, setLoading, setError } = claimsSlice.actions;
export const claimsReducer = claimsSlice.reducer;
