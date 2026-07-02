import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useSubmitClaimMutation } from '../../api/apiSlice';
import { extractErrorMessage } from '../../api/errorUtils';
import { showToast } from '../ui/uiSlice';
import { EXPENSE_CATEGORIES, DEPARTMENTS } from '../../components/constants';
import './ClaimForm.css';

const EMPTY_FORM = {
  employeeName: '',
  department: '',
  expenseCategory: '',
  amount: '',
  expenseDate: '',
  description: '',
};

export default function ClaimForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitClaim, { isLoading }] = useSubmitClaimMutation();
  const dispatch = useDispatch();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.employeeName.trim()) errors.employeeName = 'Employee name is required';
    if (!form.department.trim()) errors.department = 'Department is required';
    if (!form.expenseCategory) errors.expenseCategory = 'Category is required';
    if (!form.amount || Number(form.amount) <= 0) errors.amount = 'Amount must be greater than 0';
    if (!form.expenseDate) errors.expenseDate = 'Expense date is required';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      await submitClaim({ ...form, amount: Number(form.amount) }).unwrap();
      dispatch(showToast({ type: 'success', message: 'Expense claim submitted successfully.' }));
      setForm(EMPTY_FORM);
      setFieldErrors({});
    } catch (err) {
      dispatch(showToast({ type: 'error', message: extractErrorMessage(err) }));
      if (err?.data?.validationErrors) {
        setFieldErrors(err.data.validationErrors);
      }
    }
  };

  return (
    <form className="claim-form" onSubmit={handleSubmit} noValidate>
      <h2 className="claim-form__title">Submit Expense Claim</h2>

      <div className="claim-form__row">
        <label htmlFor="employeeName">Employee Name</label>
        <input
          id="employeeName"
          name="employeeName"
          type="text"
          value={form.employeeName}
          onChange={handleChange}
        />
        {fieldErrors.employeeName && <span className="field-error">{fieldErrors.employeeName}</span>}
      </div>

      <div className="claim-form__row">
        <label htmlFor="department">Department</label>
        <select
          id="department"
          name="department"
          value={form.department}
          onChange={handleChange}
        >
          <option value="">Select department</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
        {fieldErrors.department && <span className="field-error">{fieldErrors.department}</span>}
      </div>

      <div className="claim-form__row">
        <label htmlFor="expenseCategory">Expense Category</label>
        <select
          id="expenseCategory"
          name="expenseCategory"
          value={form.expenseCategory}
          onChange={handleChange}
        >
          <option value="">Select category</option>
          {EXPENSE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        {fieldErrors.expenseCategory && <span className="field-error">{fieldErrors.expenseCategory}</span>}
      </div>

      <div className="claim-form__row claim-form__row--split">
        <div>
          <label htmlFor="amount">Amount ($)</label>
          <input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            value={form.amount}
            onChange={handleChange}
          />
          {fieldErrors.amount && <span className="field-error">{fieldErrors.amount}</span>}
        </div>

        <div>
          <label htmlFor="expenseDate">Expense Date</label>
          <input
            id="expenseDate"
            name="expenseDate"
            type="date"
            value={form.expenseDate}
            onChange={handleChange}
          />
          {fieldErrors.expenseDate && <span className="field-error">{fieldErrors.expenseDate}</span>}
        </div>
      </div>

      <div className="claim-form__row">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={500}
          value={form.description}
          onChange={handleChange}
        />
      </div>

      <button type="submit" className="btn btn--primary" disabled={isLoading}>
        {isLoading ? 'Submitting...' : 'Submit Claim'}
      </button>
    </form>
  );
}
