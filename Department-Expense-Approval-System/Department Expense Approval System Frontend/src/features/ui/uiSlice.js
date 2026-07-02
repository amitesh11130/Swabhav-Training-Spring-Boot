import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  reviewModal: {
    isOpen: false,
    claimId: null,
    action: null, // 'approve' | 'reject'
  },
  toast: null, // { type: 'success' | 'error', message: string }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openReviewModal: (state, action) => {
      state.reviewModal = {
        isOpen: true,
        claimId: action.payload.claimId,
        action: action.payload.action,
      };
    },
    closeReviewModal: (state) => {
      state.reviewModal = { isOpen: false, claimId: null, action: null };
    },
    showToast: (state, action) => {
      state.toast = action.payload;
    },
    clearToast: (state) => {
      state.toast = null;
    },
  },
});

export const { openReviewModal, closeReviewModal, showToast, clearToast } = uiSlice.actions;
export default uiSlice.reducer;
