import { configureStore } from '@reduxjs/toolkit';
import { customerReducer } from './slices/customerSlice';
import { claimsReducer } from './slices/claimsSlice';
import applicationsReducer from './slices/applicationsSlice';

export const store = configureStore({
  reducer: {
    customer: customerReducer,
    claims: claimsReducer,
    applications: applicationsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
