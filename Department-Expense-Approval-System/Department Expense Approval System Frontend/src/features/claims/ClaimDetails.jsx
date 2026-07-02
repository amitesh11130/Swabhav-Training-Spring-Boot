import React from 'react';
import { useGetClaimByIdQuery } from '../../api/apiSlice';
import { extractErrorMessage } from '../../api/errorUtils';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency } from '../../components/constants';

export default function ClaimDetails({ id, onBack }) {
  const { data: claim, isLoading, isError, error } = useGetClaimByIdQuery(id);

  if (isLoading) {
    return <div className="card"><div className="empty-state">Loading claim details...</div></div>;
  }

  if (isError) {
    // A 404 will fall into this block, handled safely by errorUtils
    return (
      <div className="card claim-list__error">
        <div>{extractErrorMessage(error)}</div>
        <button className="btn btn--secondary" onClick={onBack}>Back to List</button>
      </div>
    );
  }

  if (!claim) {
    return <div className="card"><div className="empty-state">Claim not found.</div></div>;
  }

  return (
    <div className="card">
      <button className="btn btn--secondary" onClick={onBack} style={{ marginBottom: '20px' }}>
        &larr; Back to List
      </button>
      
      <h3 style={{ marginTop: 0 }}>Claim Details (ID: {claim.id})</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', lineHeight: '1.6' }}>
        <div>
          <label>Employee Name</label>
          <div>{claim.employeeName}</div>
        </div>
        <div>
          <label>Department</label>
          <div>{claim.department}</div>
        </div>
        <div>
          <label>Expense Category</label>
          <div>{claim.expenseCategory}</div>
        </div>
        <div>
          <label>Amount</label>
          <div style={{ fontWeight: 600 }}>{formatCurrency(claim.amount)}</div>
        </div>
        <div>
          <label>Expense Date</label>
          <div>{claim.expenseDate}</div>
        </div>
        <div>
          <label>Status</label>
          <div><StatusBadge status={claim.claimStatus} /></div>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label>Description</label>
          <div>{claim.description || '—'}</div>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label>Review Remark</label>
          <div>{claim.reviewRemark || '—'}</div>
        </div>
        <div>
          <label>Submitted On</label>
          <div>{new Date(claim.createdAt).toLocaleString()}</div>
        </div>
        <div>
          <label>Last Updated</label>
          <div>{claim.updatedAt ? new Date(claim.updatedAt).toLocaleString() : '—'}</div>
        </div>
      </div>
    </div>
  );
}