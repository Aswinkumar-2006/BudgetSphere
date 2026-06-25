import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Plus, Target, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const Goals = () => {
  const { goals, setGoals } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddFundsOpen, setIsAddFundsOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    target: '',
    current: 0,
    deadline: new Date(Date.now() + 30*86400000).toISOString().slice(0, 10)
  });

  const [addAmount, setAddAmount] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setGoals([...goals, { 
      id: crypto.randomUUID(), 
      name: formData.name, 
      target: parseFloat(formData.target), 
      current: parseFloat(formData.current),
      deadline: new Date(formData.deadline).toISOString() 
    }]);
    toast.success('Goal created');
    setIsModalOpen(false);
  };

  const handleAddFunds = (e) => {
    e.preventDefault();
    const amount = parseFloat(addAmount);
    
    setGoals(goals.map(g => {
      if (g.id === selectedGoal.id) {
        const newCurrent = g.current + amount;
        if (newCurrent >= g.target && g.current < g.target) {
          toast.success(`🎉 Congratulations! You reached your goal: ${g.name}!`);
        } else {
          toast.success('Funds added successfully');
        }
        return { ...g, current: newCurrent };
      }
      return g;
    }));
    
    setIsAddFundsOpen(false);
    setAddAmount('');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2>Savings Goals</h2>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <Plus size={18} /> Create Goal
        </button>
      </div>

      <div className="grid-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {goals.map(goal => {
          const percentage = Math.min((goal.current / goal.target) * 100, 100);
          const isComplete = goal.current >= goal.target;
          
          return (
            <div key={goal.id} className="glass p-6 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="btn-icon" style={{ 
                    background: isComplete ? 'var(--success-bg)' : 'rgba(59,130,246,0.1)',
                    color: isComplete ? 'var(--success)' : 'var(--primary)'
                  }}>
                    {isComplete ? <Trophy size={20} /> : <Target size={20} />}
                  </div>
                  <div>
                    <h3 className="text-lg m-0">{goal.name}</h3>
                    <span className="text-xs text-muted">By {format(new Date(goal.deadline), 'MMM dd, yyyy')}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-secondary font-medium">{percentage.toFixed(1)}%</span>
                </div>
              </div>

              <div className="mt-2">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-semibold">{formatCurrency(goal.current)}</span>
                  <span className="text-secondary">of {formatCurrency(goal.target)}</span>
                </div>
                <div style={{ height: '10px', background: 'var(--border-color)', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{ 
                    height: '100%', 
                    width: `${percentage}%`, 
                    background: isComplete ? 'var(--success)' : 'var(--primary)',
                    transition: 'width 0.5s ease'
                  }}></div>
                </div>
              </div>

              {!isComplete && (
                <button 
                  onClick={() => { setSelectedGoal(goal); setIsAddFundsOpen(true); }} 
                  className="btn btn-outline w-full mt-2"
                >
                  Add Funds
                </button>
              )}
              {isComplete && (
                <div className="text-center text-success text-sm font-medium mt-2">
                  Goal Achieved!
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass p-6 w-full" style={{ maxWidth: '400px', background: 'var(--bg-color)' }}>
            <h3 className="mb-4">Create Savings Goal</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Goal Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">Target Amount</label>
                <input type="number" step="1" value={formData.target} onChange={e => setFormData({...formData, target: e.target.value})} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">Initial Saved Amount</label>
                <input type="number" step="1" value={formData.current} onChange={e => setFormData({...formData, current: e.target.value})} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">Target Date</label>
                <input type="date" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} className="form-input" required />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAddFundsOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass p-6 w-full" style={{ maxWidth: '400px', background: 'var(--bg-color)' }}>
            <h3 className="mb-4">Add Funds to {selectedGoal?.name}</h3>
            <form onSubmit={handleAddFunds}>
              <div className="form-group">
                <label className="form-label">Amount to Add</label>
                <input type="number" step="1" value={addAmount} onChange={e => setAddAmount(e.target.value)} className="form-input" required />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsAddFundsOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
