import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface InsuranceApplication {
  id: string;
  productId: number;
  productName: string;
  location: string;
  applicantEmail: string;
  applicantName: string;
  status: 'pending_review' | 'approved' | 'rejected';
  submittedAt: string;
}

interface ApplicationsState {
  applications: InsuranceApplication[];
  loading: boolean;
  error: string | null;
}

const initialState: ApplicationsState = {
  applications: [],
  loading: false,
  error: null,
};

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    addApplication: (state, action: PayloadAction<InsuranceApplication>) => {
      state.applications.push(action.payload);
    },
    setApplications: (state, action: PayloadAction<InsuranceApplication[]>) => {
      state.applications = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { addApplication, setApplications, setLoading, setError } = applicationsSlice.actions;
export default applicationsSlice.reducer;
