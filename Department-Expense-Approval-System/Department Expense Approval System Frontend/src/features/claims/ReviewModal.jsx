import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useApproveClaimMutation, useRejectClaimMutation } from '../../api/apiSlice';
import { extractErrorMessage } from '../../api/errorUtils';
import { closeReviewModal, showToast } from '../ui/uiSlice';
import './ReviewModal.css';

export default function ReviewModal() {
  const { isOpen, claimId, action } = useSelector((state) => state.ui.reviewModal);
  const [remark, setRemark] = useState('');
  const dispatch = useDispatch();

  const [approveClaim, { isLoading: isApproving }] = useApproveClaimMutation();
  const [rejectClaim, { isLoading: isRejecting }] = useRejectClaimMutation();
  const isSubmitting = isApproving || isRejecting;

  useEffect(() => {
    if (isOpen) setRemark('');
  }, [isOpen]);

  if (!isOpen) return null;

  const isApprove = action === 'approve';

  const handleConfirm = async () => {
    try {
      if (isApprove) {
        await approveClaim({ id: claimId, reviewRemark: remark }).unwrap();
        dispatch(showToast({ type: 'success', message: 'Claim approved.' }));
      } else {
        await rejectClaim({ id: claimId, reviewRemark: remark }).unwrap();
        dispatch(showToast({ type: 'success', message: 'Claim rejected.' }));
      }
      dispatch(closeReviewModal());
    } catch (err) {
      // Surfaces budget-exceeded (422) and invalid-state (409) errors from the backend
      dispatch(showToast({ type: 'error', message: extractErrorMessage(err) }));
    }
  };

  return (
    <div className="review-modal__overlay" onClick={() => dispatch(closeReviewModal())}>
      <div className="review-modal" onClick={(e) => e.stopPropagation()}>
        <h3>{isApprove ? 'Approve Claim' : 'Reject Claim'}</h3>
        <p className="review-modal__claim-id">Claim #{claimId}</p>

        <label htmlFor="reviewRemark">Remark {isApprove ? '(optional)' : '(recommended)'}</label>
        <textarea
          id="reviewRemark"
          rows={4}
          maxLength={500}
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
          placeholder={isApprove ? 'Add any notes for this approval...' : 'Explain why this claim is being rejected...'}
        />

        <div className="review-modal__actions">
          <button className="btn btn--secondary" onClick={() => dispatch(closeReviewModal())} disabled={isSubmitting}>
            Cancel
          </button>
          <button
            className={isApprove ? 'btn btn--approve' : 'btn btn--reject'}
            onClick={handleConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processing...' : isApprove ? 'Confirm Approve' : 'Confirm Reject'}
          </button>
        </div>
      </div>
    </div>
  );
}
