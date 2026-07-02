import React from 'react';
import { useGetBudgetByIdQuery } from '../../api/apiSlice';
import { extractErrorMessage } from '../../api/errorUtils';
import { MONTH_NAMES, formatCurrency } from '../../components/constants';

export default function BudgetDetails({ id, onBack }) {
  const { data: budget, isLoading, isError, error } = useGetBudgetByIdQuery(id);

  if (isLoading) {
    return <div className="card"><div className="empty-state">Loading budget details...</div></div>;
  }

  if (isError) {
    return (
      <div className="card claim-list__error">
        <div>{extractErrorMessage(error)}</div>
        <button className="btn btn--secondary" onClick={onBack}>Back to List</button>
      </div>
    );
  }

  if (!budget) {
    return <div className="card"><div className="empty-state">Budget not found.</div></div>;
  }

  return (
    <div className="card">
      <button className="btn btn--secondary" onClick={onBack} style={{ marginBottom: '20px' }}>
        &larr; Back to List
      </button>

      <h3 style={{ marginTop: 0 }}>Budget Details (ID: {budget.id})</h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', lineHeight: '1.6' }}>
        <div>
          <label>Department</label>
          <div>{budget.departmentName}</div>
        </div>
        <div>
          <label>Period</label>
          <div>{MONTH_NAMES[budget.budgetMonth - 1]} {budget.budgetYear}</div>
        </div>
        <div>
          <label>Budget Amount</label>
          <div style={{ fontWeight: 600 }}>{formatCurrency(budget.budgetAmount)}</div>
        </div>
        <div>
          <label>Created On</label>
          <div>{new Date(budget.createdAt).toLocaleString()}</div>
        </div>
        <div>
          <label>Last Updated</label>
          <div>{budget.updatedAt ? new Date(budget.updatedAt).toLocaleString() : '—'}</div>
        </div>
      </div>
    </div>
  );
}