import React, { useState } from 'react';
import ClaimForm from './features/claims/ClaimForm';
import ClaimList from './features/claims/ClaimList';
import BudgetManager from './features/budgets/BudgetManager';
import SummaryDashboard from './features/summary/SummaryDashboard';
import Toast from './components/Toast';

const TABS = [
  { key: 'submit', label: 'Submit Claim', component: ClaimForm },
  { key: 'review', label: 'Review Claims', component: ClaimList },
  { key: 'budgets', label: 'Department Budgets', component: BudgetManager },
  { key: 'summary', label: 'Finance Summary', component: SummaryDashboard },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('submit');
  const ActiveComponent = TABS.find((t) => t.key === activeTab).component;

  return (
    <div className="app-shell">
      <h1>Department Expense Approval System</h1>

      <nav className="app-nav">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={activeTab === tab.key ? 'active' : ''}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <ActiveComponent />
      <Toast />
    </div>
  );
}
