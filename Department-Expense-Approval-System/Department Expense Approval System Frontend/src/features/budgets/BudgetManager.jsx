import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useGetBudgetsQuery, useCreateBudgetMutation } from '../../api/apiSlice';
import { extractErrorMessage } from '../../api/errorUtils';
import { showToast } from '../ui/uiSlice';
import { MONTH_NAMES, formatCurrency, DEPARTMENTS } from '../../components/constants';
import './BudgetManager.css';
import BudgetDetails from './BudgetDetails';

const EMPTY_FORM = { departmentName: '', budgetMonth: '', budgetYear: '', budgetAmount: '' };

export default function BudgetManager() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [selectedBudgetId, setSelectedBudgetId] = useState(null);
  const dispatch = useDispatch();

  const { data: budgets = [], isLoading, isError, error, refetch } = useGetBudgetsQuery();
  const [createBudget, { isLoading: isSaving }] = useCreateBudgetMutation();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.departmentName.trim()) errors.departmentName = 'Department name is required';
    if (!form.budgetMonth) errors.budgetMonth = 'Month is required';
    if (!form.budgetYear) errors.budgetYear = 'Year is required';
    if (!form.budgetAmount || Number(form.budgetAmount) <= 0) errors.budgetAmount = 'Amount must be greater than 0';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      await createBudget({
        departmentName: form.departmentName,
        budgetMonth: Number(form.budgetMonth),
        budgetYear: Number(form.budgetYear),
        budgetAmount: Number(form.budgetAmount),
      }).unwrap();
      dispatch(showToast({ type: 'success', message: 'Budget created successfully.' }));
      setForm(EMPTY_FORM);
      setFieldErrors({});
    } catch (err) {
      // Surfaces 409 duplicate-budget conflicts from the backend's unique constraint
      dispatch(showToast({ type: 'error', message: extractErrorMessage(err) }));
    }
  };

  if (selectedBudgetId) {
    return (
      <div className="budget-manager">
        <h2>Department Budgets</h2>
        <BudgetDetails id={selectedBudgetId} onBack={() => setSelectedBudgetId(null)} />
      </div>
    );
  }

  return (
    <div className="budget-manager">
      <h2>Department Budgets</h2>

      <form className="card budget-manager__form" onSubmit={handleSubmit} noValidate>
        <h3>Set Monthly Budget</h3>
        <div className="budget-manager__form-grid">
          <div>
            <label htmlFor="departmentName">Department</label>
            {/* Replaced input with select */}
            <select
              id="departmentName"
              name="departmentName"
              value={form.departmentName}
              onChange={handleChange}
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
            {fieldErrors.departmentName && <span className="field-error">{fieldErrors.departmentName}</span>}
          </div>
          <div>
            <label htmlFor="budgetMonth">Month</label>
            <select id="budgetMonth" name="budgetMonth" value={form.budgetMonth} onChange={handleChange}>
              <option value="">Select</option>
              {MONTH_NAMES.map((m, idx) => <option key={m} value={idx + 1}>{m}</option>)}
            </select>
            {fieldErrors.budgetMonth && <span className="field-error">{fieldErrors.budgetMonth}</span>}
          </div>
          <div>
            <label htmlFor="budgetYear">Year</label>
            <input id="budgetYear" name="budgetYear" type="number" value={form.budgetYear} onChange={handleChange} placeholder="2026" />
            {fieldErrors.budgetYear && <span className="field-error">{fieldErrors.budgetYear}</span>}
          </div>
          <div>
            <label htmlFor="budgetAmount">Budget Amount ($)</label>
            <input id="budgetAmount" name="budgetAmount" type="number" step="0.01" min="0.01" value={form.budgetAmount} onChange={handleChange} />
            {fieldErrors.budgetAmount && <span className="field-error">{fieldErrors.budgetAmount}</span>}
          </div>
        </div>
        <button type="submit" className="btn btn--primary" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Create Budget'}
        </button>
      </form>

      <section className="card">
        <h3>All Budgets</h3>
        {isLoading && <div className="empty-state">Loading budgets...</div>}
        {isError && (
          <div className="claim-list__error">
            {extractErrorMessage(error)}
            <button className="btn btn--secondary" onClick={refetch}>Retry</button>
          </div>
        )}
        {!isLoading && !isError && (
          budgets.length === 0 ? (
            <div className="empty-state">No budgets defined yet.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Month</th>
                  <th>Year</th>
                  <th>Budget</th>
                  <th>Actions</th> {/* New Column */}
                </tr>
              </thead>
              <tbody>
                {budgets.map((b) => (
                  <tr key={b.id}>
                    <td>{b.departmentName}</td>
                    <td>{MONTH_NAMES[b.budgetMonth - 1]}</td>
                    <td>{b.budgetYear}</td>
                    <td>{formatCurrency(b.budgetAmount)}</td>
                    <td>
                      <button 
                        className="btn btn--secondary btn--sm" 
                        onClick={() => setSelectedBudgetId(b.id)}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </section>
    </div>
  );
}
