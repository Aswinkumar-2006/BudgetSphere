import React, { useState, useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Plus, AlertTriangle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Budgets = () => {
  const { budgets, setBudgets, transactions, categories } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    category: categories.expense[0],
    limit: '',
    month: new Date().toISOString().slice(0, 7) // YYYY-MM
  });

  const currentMonth = new Date().toISOString().slice(0, 7);

  // Calculate progress for each budget
  const budgetProgress = useMemo(() => {
    return budgets.map(b => {
      const spent = transactions
        .filter(t => t.type === 'expense' && t.category === b.category && t.date.startsWith(b.month))
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      const percentage = Math.min((spent / b.limit) * 100, 100);
      const isOver = spent > b.limit;
      const remaining = b.limit - spent;

      return { ...b, spent, percentage, isOver, remaining };
    }).filter(b => b.month === currentMonth);
  }, [budgets, transactions, currentMonth]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const existing = budgets.find(b => b.category === formData.category && b.month === formData.month);
    if (existing) {
      toast.error('Budget for this category already exists this month');
      return;
    }
    
    setBudgets([...budgets, { 
      id: crypto.randomUUID(), 
      category: formData.category, 
      limit: parseFloat(formData.limit), 
      month: formData.month 
    }]);
    toast.success('Budget created');
    setIsModalOpen(false);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2>Monthly Budgets</h2>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <Plus size={18} /> Create Budget
        </button>
      </div>

      <div className="grid-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {budgetProgress.map(budget => (
          <div key={budget.id} className="glass p-6 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg m-0">{budget.category}</h3>
                <span className="text-xs text-muted">Budget: {formatCurrency(budget.limit)}</span>
              </div>
              <div className="btn-icon" style={{ 
                background: budget.isOver ? 'var(--danger-bg)' : 'var(--success-bg)',
                color: budget.isOver ? 'var(--danger)' : 'var(--success)',
              }}>
                {budget.isOver ? <AlertTriangle size={20} /> : <CheckCircle size={20} />}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-secondary">Spent: {formatCurrency(budget.spent)}</span>
                <span className={budget.isOver ? 'text-danger font-semibold' : 'text-success'}>
                  {budget.isOver ? 'Over by ' : 'Left: '}{formatCurrency(Math.abs(budget.remaining))}
                </span>
              </div>
              <div style={{ height: '8px', background: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ 
                  height: '100%', 
                  width: `${budget.percentage}%`, 
                  background: budget.isOver ? 'var(--danger)' : (budget.percentage > 80 ? 'var(--warning)' : 'var(--primary)'),
                  transition: 'width 0.5s ease'
                }}></div>
              </div>
            </div>

            {budget.isOver && (
              <div className="p-3 text-sm flex gap-2 items-center" style={{ background: 'var(--danger-bg)', color: 'var(--danger)', borderRadius: '8px' }}>
                <AlertTriangle size={16} /> Overspending Alert!
              </div>
            )}
          </div>
        ))}
        
        {budgetProgress.length === 0 && (
          <div className="col-span-full text-center p-8 text-muted glass">
            No budgets set for this month. Create one to start tracking!
          </div>
        )}
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass p-6 w-full" style={{ maxWidth: '400px', background: 'var(--bg-color)' }}>
            <h3 className="mb-4">Create Monthly Budget</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="form-select">
                  {categories.expense.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Monthly Limit</label>
                <input type="number" step="1" value={formData.limit} onChange={e => setFormData({...formData, limit: e.target.value})} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">Month</label>
                <input type="month" value={formData.month} onChange={e => setFormData({...formData, month: e.target.value})} className="form-input" required />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets;
