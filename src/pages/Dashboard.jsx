import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { accounts, transactions, goals } = useFinance();

  // Calculate summary stats
  const stats = useMemo(() => {
    const totalBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
    
    // For simplicity, let's take income/expenses from all time, 
    // or we could filter by current month. Let's do all time for now.
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const totalSavingsGoals = goals.reduce((sum, g) => sum + parseFloat(g.current), 0);

    return { totalBalance, totalIncome, totalExpense, totalSavingsGoals };
  }, [accounts, transactions, goals]);

  // Get 5 most recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Overview Cards */}
      <div className="grid-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        
        <div className="glass p-6 flex flex-col gap-4 relative overflow-hidden">
          <div className="flex justify-between items-center">
            <span className="text-secondary font-medium">Total Balance</span>
            <div className="btn-icon" style={{ background: 'rgba(59,130,246,0.1)', color: 'var(--primary)' }}>
              <Wallet size={20} />
            </div>
          </div>
          <h2 className="text-2xl font-bold">{formatCurrency(stats.totalBalance)}</h2>
        </div>

        <div className="glass p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <span className="text-secondary font-medium">Total Income</span>
            <div className="btn-icon" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
              <ArrowUpRight size={20} />
            </div>
          </div>
          <h2 className="text-2xl font-bold">{formatCurrency(stats.totalIncome)}</h2>
        </div>

        <div className="glass p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <span className="text-secondary font-medium">Total Expense</span>
            <div className="btn-icon" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>
              <ArrowDownRight size={20} />
            </div>
          </div>
          <h2 className="text-2xl font-bold">{formatCurrency(stats.totalExpense)}</h2>
        </div>

        <div className="glass p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <span className="text-secondary font-medium">Total Savings</span>
            <div className="btn-icon" style={{ background: 'rgba(139,92,246,0.1)', color: 'var(--secondary)' }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <h2 className="text-2xl font-bold">{formatCurrency(stats.totalSavingsGoals)}</h2>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* Recent Transactions List */}
        <div className="glass p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl">Recent Transactions</h3>
            <Link to="/transactions" className="btn btn-outline text-sm">View All</Link>
          </div>
          
          <div className="flex flex-col gap-4">
            {recentTransactions.length > 0 ? (
              recentTransactions.map(tx => (
                <div key={tx.id} className="flex justify-between items-center p-3" style={{ borderRadius: '12px', background: 'rgba(0,0,0,0.02)' }}>
                  <div className="flex items-center gap-4">
                    <div className="btn-icon" style={{ 
                      background: tx.type === 'income' ? 'var(--success-bg)' : 'var(--danger-bg)',
                      color: tx.type === 'income' ? 'var(--success)' : 'var(--danger)'
                    }}>
                      {tx.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold m-0">{tx.category}</h4>
                      <span className="text-xs text-muted">{format(new Date(tx.date), 'MMM dd, yyyy')}</span>
                    </div>
                  </div>
                  <div className={`font-semibold ${tx.type === 'income' ? 'text-success' : 'text-danger'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted text-center py-4">No transactions yet.</p>
            )}
          </div>
        </div>

        {/* Quick Transfer / Accounts Summary */}
        <div className="glass p-6">
          <h3 className="text-xl mb-4">Your Accounts</h3>
          <div className="flex flex-col gap-3">
            {accounts.slice(0, 4).map(acc => (
              <div key={acc.id} className="flex justify-between items-center border-b pb-2 mb-2" style={{ borderColor: 'var(--border-color)' }}>
                <div>
                  <h4 className="text-sm font-medium">{acc.name}</h4>
                  <span className="text-xs text-muted">{acc.type}</span>
                </div>
                <div className="font-semibold">{formatCurrency(acc.balance)}</div>
              </div>
            ))}
          </div>
          <Link to="/accounts" className="btn btn-primary w-full mt-4 text-sm">Manage Accounts</Link>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
