import React, { useState, useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Plus, Download, Search, ArrowUpRight, ArrowDownRight, Filter } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const Transactions = () => {
  const { transactions, addTransaction, accounts, categories } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category: categories.expense[0],
    accountId: accounts[0]?.id || '',
    note: '',
    date: new Date().toISOString().slice(0, 10)
  });

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const matchesSearch = tx.note?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            tx.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || tx.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [transactions, searchTerm, filterType]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.accountId) {
      toast.error('Please create an account first');
      return;
    }
    addTransaction({
      ...formData,
      amount: parseFloat(formData.amount),
      date: new Date(formData.date).toISOString()
    });
    toast.success('Transaction added');
    setIsModalOpen(false);
  };

  const handleTypeChange = (type) => {
    setFormData(prev => ({ 
      ...prev, 
      type, 
      category: type === 'income' ? categories.income[0] : categories.expense[0] 
    }));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const exportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Date,Type,Category,Amount,Account,Note\n"
      + filteredTransactions.map(e => {
        const acc = accounts.find(a => a.id === e.accountId)?.name || 'Unknown';
        return `${format(new Date(e.date), 'yyyy-MM-dd')},${e.type},${e.category},${e.amount},${acc},"${e.note || ''}"`;
      }).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "transactions.csv");
    document.body.appendChild(link);
    link.click();
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredTransactions.map(e => ({
      Date: format(new Date(e.date), 'yyyy-MM-dd'),
      Type: e.type,
      Category: e.category,
      Amount: e.amount,
      Account: accounts.find(a => a.id === e.accountId)?.name || 'Unknown',
      Note: e.note
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Transactions");
    XLSX.writeFile(wb, "transactions.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Transaction History", 14, 15);
    const tableData = filteredTransactions.map(e => [
      format(new Date(e.date), 'yyyy-MM-dd'),
      e.type,
      e.category,
      e.amount,
      accounts.find(a => a.id === e.accountId)?.name || 'Unknown',
      e.note || ''
    ]);
    doc.autoTable({
      head: [['Date', 'Type', 'Category', 'Amount', 'Account', 'Note']],
      body: tableData,
      startY: 20
    });
    doc.save("transactions.pdf");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2>Transactions</h2>
        <div className="flex gap-3">
          <div className="flex gap-2">
            <button onClick={exportCSV} className="btn btn-outline text-sm" title="Export CSV"><Download size={16} /> CSV</button>
            <button onClick={exportExcel} className="btn btn-outline text-sm" title="Export Excel"><Download size={16} /> Excel</button>
            <button onClick={exportPDF} className="btn btn-outline text-sm" title="Export PDF"><Download size={16} /> PDF</button>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
            <Plus size={18} /> Add Transaction
          </button>
        </div>
      </div>

      <div className="glass p-6">
        <div className="flex gap-4 mb-6">
          <div className="form-group flex-1 m-0 relative">
            <Search className="absolute left-3 top-3 text-muted" size={18} />
            <input 
              type="text" 
              placeholder="Search by note or category..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className="form-input w-full" 
              style={{ paddingLeft: '2.5rem' }} 
            />
          </div>
          <div className="form-group m-0 w-48 relative">
            <Filter className="absolute left-3 top-3 text-muted" size={18} />
            <select 
              value={filterType} 
              onChange={e => setFilterType(e.target.value)} 
              className="form-select w-full" 
              style={{ paddingLeft: '2.5rem' }}
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expense Only</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="w-full text-left" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th className="py-3 font-medium text-secondary">Date</th>
                <th className="py-3 font-medium text-secondary">Details</th>
                <th className="py-3 font-medium text-secondary">Category</th>
                <th className="py-3 font-medium text-secondary">Account</th>
                <th className="py-3 font-medium text-secondary text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map(tx => (
                <tr key={tx.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td className="py-3">{format(new Date(tx.date), 'MMM dd, yyyy')}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="btn-icon" style={{ 
                        background: tx.type === 'income' ? 'var(--success-bg)' : 'var(--danger-bg)',
                        color: tx.type === 'income' ? 'var(--success)' : 'var(--danger)',
                        padding: '4px', width: '24px', height: '24px'
                      }}>
                        {tx.type === 'income' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      </div>
                      <span className="text-sm">{tx.note || '-'}</span>
                    </div>
                  </td>
                  <td className="py-3"><span className="badge badge-primary">{tx.category}</span></td>
                  <td className="py-3 text-sm text-secondary">{accounts.find(a => a.id === tx.accountId)?.name}</td>
                  <td className={`py-3 text-right font-semibold ${tx.type === 'income' ? 'text-success' : 'text-danger'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-muted">No transactions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass p-6 w-full" style={{ maxWidth: '400px', background: 'var(--bg-color)' }}>
            <h3 className="mb-4">Add Transaction</h3>
            <form onSubmit={handleSubmit}>
              <div className="flex gap-2 mb-4">
                <button type="button" onClick={() => handleTypeChange('expense')} className={`flex-1 py-2 rounded-lg font-medium ${formData.type === 'expense' ? 'bg-danger text-white' : 'btn-outline'}`} style={{ backgroundColor: formData.type === 'expense' ? 'var(--danger)' : 'transparent', color: formData.type === 'expense' ? 'white' : 'var(--text-primary)' }}>Expense</button>
                <button type="button" onClick={() => handleTypeChange('income')} className={`flex-1 py-2 rounded-lg font-medium ${formData.type === 'income' ? 'bg-success text-white' : 'btn-outline'}`} style={{ backgroundColor: formData.type === 'income' ? 'var(--success)' : 'transparent', color: formData.type === 'income' ? 'white' : 'var(--text-primary)' }}>Income</button>
              </div>

              <div className="form-group">
                <label className="form-label">Amount</label>
                <input type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="form-input" required />
              </div>
              
              <div className="form-group">
                <label className="form-label">Category</label>
                <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="form-select">
                  {categories[formData.type].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Account</label>
                <select value={formData.accountId} onChange={e => setFormData({...formData, accountId: e.target.value})} className="form-select" required>
                  {accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({formatCurrency(a.balance)})</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Date</label>
                <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="form-input" required />
              </div>

              <div className="form-group">
                <label className="form-label">Note (Optional)</label>
                <input type="text" value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})} className="form-input" />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Transaction</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
