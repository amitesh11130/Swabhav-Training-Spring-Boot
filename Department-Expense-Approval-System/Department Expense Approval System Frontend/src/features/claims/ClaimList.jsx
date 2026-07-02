import React, { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useGetClaimsQuery } from '../../api/apiSlice';
import { extractErrorMessage } from '../../api/errorUtils';
import { openReviewModal } from '../ui/uiSlice';
import StatusBadge from '../../components/StatusBadge';
import { CLAIM_STATUSES, EXPENSE_CATEGORIES, formatCurrency, DEPARTMENTS } from '../../components/constants';
import ReviewModal from './ReviewModal';
import './ClaimList.css';
import ClaimDetails from './ClaimDetails';

const EMPTY_FILTERS = { department: '', month: '', year: '', status: '', category: '' };

export default function ClaimList() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [selectedClaimId, setSelectedClaimId] = useState(null);
  const dispatch = useDispatch();

  const { data: claims = [], isLoading, isError, error, refetch } = useGetClaimsQuery(filters);

  const { pendingClaims, decidedClaims } = useMemo(() => {
    return {
      pendingClaims: claims.filter((c) => c.claimStatus === 'PENDING'),
      decidedClaims: claims.filter((c) => c.claimStatus !== 'PENDING'),
    };
  }, [claims]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => setFilters(EMPTY_FILTERS);

if (selectedClaimId) {
    return (
      <div className="claim-list">
        <h2>Review Expense Claims</h2>
        <ClaimDetails id={selectedClaimId} onBack={() => setSelectedClaimId(null)} />
        <ReviewModal />
      </div>
    );
  }

  const renderRow = (claim) => (
    <tr key={claim.id}>
      <td>{claim.employeeName}</td>
      <td>{claim.department}</td>
      <td>{claim.expenseCategory}</td>
      <td>{formatCurrency(claim.amount)}</td>
      <td>{claim.expenseDate}</td>
      <td><StatusBadge status={claim.claimStatus} /></td>
      <td className="claim-list__remark">{claim.reviewRemark || '—'}</td>
      <td>
        {claim.claimStatus === 'PENDING' ? (
          <div className="claim-list__actions">
            <button
            className="btn btn--secondary btn--sm"
            onClick={() => setSelectedClaimId(claim.id)}
          >
            Details
          </button>
            <button
              className="btn btn--approve btn--sm"
              onClick={() => dispatch(openReviewModal({ claimId: claim.id, action: 'approve' }))}
            >
              Approve
            </button>
            <button
              className="btn btn--reject btn--sm"
              onClick={() => dispatch(openReviewModal({ claimId: claim.id, action: 'reject' }))}
            >
              Reject
            </button>
          </div>
        ) : (
          <span className="claim-list__decided-dash">—</span>
        )}
      </td>
    </tr>
  );

  return (
    <div className="claim-list">
      <h2>Review Expense Claims</h2>

      <div className="claim-list__filters card">
        <div>
          <label htmlFor="f-department">Department</label>
          {/* Replaced input with select */}
          <select 
            id="f-department" 
            name="department" 
            value={filters.department} 
            onChange={handleFilterChange}
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-month">Month</label>
          <input id="f-month" name="month" type="number" min="1" max="12" value={filters.month} onChange={handleFilterChange} placeholder="1-12" />
        </div>
        <div>
          <label htmlFor="f-year">Year</label>
          <input id="f-year" name="year" type="number" value={filters.year} onChange={handleFilterChange} placeholder="2026" />
        </div>
        <div>
          <label htmlFor="f-status">Status</label>
          <select id="f-status" name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">All</option>
            {CLAIM_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-category">Category</label>
          <select id="f-category" name="category" value={filters.category} onChange={handleFilterChange}>
            <option value="">All</option>
            {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button className="btn btn--secondary claim-list__clear" onClick={clearFilters}>Clear Filters</button>
      </div>

      {isLoading && <div className="empty-state">Loading claims...</div>}

      {isError && (
        <div className="claim-list__error card">
          {extractErrorMessage(error)}
          <button className="btn btn--secondary" onClick={refetch}>Retry</button>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <section className="card claim-list__section claim-list__section--pending">
            <h3>Pending Claims <span className="claim-list__count">{pendingClaims.length}</span></h3>
            {pendingClaims.length === 0 ? (
              <div className="empty-state">No pending claims.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Employee</th><th>Department</th><th>Category</th><th>Amount</th>
                    <th>Date</th><th>Status</th><th>Remark</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>{pendingClaims.map(renderRow)}</tbody>
              </table>
            )}
          </section>

          <section className="card claim-list__section">
            <h3>Approved &amp; Rejected Claims <span className="claim-list__count">{decidedClaims.length}</span></h3>
            {decidedClaims.length === 0 ? (
              <div className="empty-state">No reviewed claims yet.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Employee</th><th>Department</th><th>Category</th><th>Amount</th>
                    <th>Date</th><th>Status</th><th>Remark</th>
                  </tr>
                </thead>
                <tbody>{decidedClaims.map(renderRow)}</tbody>
              </table>
            )}
          </section>
        </>
      )}

      <ReviewModal />
    </div>
  );
}
