import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Plus, Edit2, Trash2, Wallet, CreditCard, Landmark, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';

const Accounts = () => {
  const { accounts, addAccount, updateAccount, deleteAccount } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', type: 'Bank', balance: 0 });

  const accountTypes = ['Bank', 'Cash', 'Credit/Debit Card', 'UPI'];

  const getIcon = (type) => {
    switch (type) {
      case 'Cash': return <Wallet className="text-success" />;
      case 'Credit/Debit Card': return <CreditCard className="text-warning" />;
      case 'UPI': return <Smartphone className="text-secondary" />;
      default: return <Landmark className="text-primary" />;
    }
  };

  const handleOpenModal = (account = null) => {
    if (account) {
      setEditingId(account.id);
      setFormData({ name: account.name, type: account.type, balance: account.balance });
    } else {
      setEditingId(null);
      setFormData({ name: '', type: 'Bank', balance: 0 });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateAccount(editingId, { ...formData, balance: parseFloat(formData.balance) });
      toast.success('Account updated');
    } else {
      addAccount({ ...formData, balance: parseFloat(formData.balance) });
      toast.success('Account created');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      deleteAccount(id);
      toast.success('Account deleted');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2>Your Accounts</h2>
        <button onClick={() => handleOpenModal()} className="btn btn-primary">
          <Plus size={18} /> Add Account
        </button>
      </div>

      <div className="grid-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {accounts.map(acc => (
          <div key={acc.id} className="glass p-6 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="btn-icon" style={{ background: 'rgba(0,0,0,0.05)' }}>
                  {getIcon(acc.type)}
                </div>
                <div>
                  <h3 className="text-lg m-0">{acc.name}</h3>
                  <span className="text-xs text-muted">{acc.type}</span>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => handleOpenModal(acc)} className="btn-icon"><Edit2 size={16} /></button>
                <button onClick={() => handleDelete(acc.id)} className="btn-icon" style={{ color: 'var(--danger)' }}><Trash2 size={16} /></button>
              </div>
            </div>
            <div className="mt-2">
              <span className="text-sm text-secondary">Balance</span>
              <h2 className={`text-2xl font-bold ${parseFloat(acc.balance) < 0 ? 'text-danger' : ''}`}>
                {formatCurrency(acc.balance)}
              </h2>
            </div>
          </div>
        ))}
        {accounts.length === 0 && (
          <div className="col-span-full text-center p-8 text-muted">
            No accounts found. Create one to get started!
          </div>
        )}
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass p-6 w-full" style={{ maxWidth: '400px', background: 'var(--bg-color)' }}>
            <h3 className="mb-4">{editingId ? 'Edit Account' : 'Add New Account'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Account Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="form-input" required placeholder="e.g. Chase Checking" />
              </div>
              <div className="form-group">
                <label className="form-label">Account Type</label>
                <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="form-select">
                  {accountTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Initial Balance</label>
                <input type="number" step="0.01" value={formData.balance} onChange={e => setFormData({...formData, balance: e.target.value})} className="form-input" required />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounts;
