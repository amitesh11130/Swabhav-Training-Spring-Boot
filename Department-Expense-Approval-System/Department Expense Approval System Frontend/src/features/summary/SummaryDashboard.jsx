import React, { useState } from 'react';
import { useGetMonthlySummaryQuery } from '../../api/apiSlice';
import { extractErrorMessage } from '../../api/errorUtils';
import { MONTH_NAMES, formatCurrency, DEPARTMENTS } from '../../components/constants';
import './SummaryDashboard.css';

const now = new Date();

export default function SummaryDashboard() {
  const [department, setDepartment] = useState('');
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [queryArgs, setQueryArgs] = useState(null);

  const { data: summary, isFetching, isError, error } = useGetMonthlySummaryQuery(queryArgs, {
    skip: !queryArgs,
  });

  const handleFetch = (e) => {
    e.preventDefault();
    if (!department.trim()) return;
    setQueryArgs({ department, month: Number(month), year: Number(year) });
  };

  const utilizationPct = summary && Number(summary.budgetAmount) > 0
    ? Math.min(100, (Number(summary.totalApprovedExpense) / Number(summary.budgetAmount)) * 100)
    : 0;

  return (
    <div className="summary-dashboard">
      <h2>Monthly Finance Summary</h2>

      <form className="card summary-dashboard__filters" onSubmit={handleFetch}>
       <div>
          <label htmlFor="s-department">Department</label>
          <select 
            id="s-department" 
            value={department} 
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option value="">Select department</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="s-month">Month</label>
          <select id="s-month" value={month} onChange={(e) => setMonth(e.target.value)}>
            {MONTH_NAMES.map((m, idx) => <option key={m} value={idx + 1}>{m}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="s-year">Year</label>
          <input id="s-year" type="number" value={year} onChange={(e) => setYear(e.target.value)} />
        </div>
        <button type="submit" className="btn btn--primary">View Summary</button>
      </form>

      {isFetching && <div className="empty-state">Loading summary...</div>}

      {isError && (
        <div className="card summary-dashboard__error">{extractErrorMessage(error)}</div>
      )}

      {!isFetching && !isError && summary && (
        <div className="summary-dashboard__grid">
          <div className="card summary-card">
            <span className="summary-card__label">Monthly Budget</span>
            <span className="summary-card__value">{formatCurrency(summary.budgetAmount)}</span>
          </div>
          <div className="card summary-card">
            <span className="summary-card__label">Approved Expense</span>
            <span className="summary-card__value summary-card__value--approved">{formatCurrency(summary.totalApprovedExpense)}</span>
          </div>
          <div className="card summary-card">
            <span className="summary-card__label">Pending Expense</span>
            <span className="summary-card__value summary-card__value--pending">{formatCurrency(summary.totalPendingExpense)}</span>
          </div>
          <div className="card summary-card">
            <span className="summary-card__label">Remaining Budget</span>
            <span className={`summary-card__value ${Number(summary.remainingBudget) < 0 ? 'summary-card__value--negative' : ''}`}>
              {formatCurrency(summary.remainingBudget)}
            </span>
          </div>

          <div className="card summary-card">
            <span className="summary-card__label">Pending Claims</span>
            <span className="summary-card__value">{summary.pendingCount}</span>
          </div>
          <div className="card summary-card">
            <span className="summary-card__label">Approved Claims</span>
            <span className="summary-card__value">{summary.approvedCount}</span>
          </div>
          <div className="card summary-card">
            <span className="summary-card__label">Rejected Claims</span>
            <span className="summary-card__value">{summary.rejectedCount}</span>
          </div>
          <div className="card summary-card">
            <span className="summary-card__label">Budget Utilization</span>
            <span className="summary-card__value">{utilizationPct.toFixed(1)}%</span>
          </div>
        </div>
      )}

      {!queryArgs && !isFetching && (
        <div className="empty-state">Select a department, month, and year to view the summary.</div>
      )}
    </div>
  );
}
