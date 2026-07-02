import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearToast } from '../features/ui/uiSlice';
import './Toast.css';

export default function Toast() {
  const toast = useSelector((state) => state.ui.toast);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dispatch(clearToast()), 4000);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast) return null;

  return (
    <div className={`toast toast--${toast.type}`} role="alert">
      <span>{toast.message}</span>
      <button className="toast__close" onClick={() => dispatch(clearToast())} aria-label="Dismiss">
        &times;
      </button>
    </div>
  );
}
