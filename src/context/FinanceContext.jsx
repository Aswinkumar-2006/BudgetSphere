import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const FinanceContext = createContext();

export const useFinance = () => useContext(FinanceContext);

export const FinanceProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem('users')) || []);
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('currentUser')) || null);
  
  const [accounts, setAccounts] = useState(() => JSON.parse(localStorage.getItem('accounts')) || []);
  const [transactions, setTransactions] = useState(() => JSON.parse(localStorage.getItem('transactions')) || []);
  const [budgets, setBudgets] = useState(() => JSON.parse(localStorage.getItem('budgets')) || []);
  const [goals, setGoals] = useState(() => JSON.parse(localStorage.getItem('goals')) || []);
  const [categories, setCategories] = useState(() => JSON.parse(localStorage.getItem('categories')) || {
    income: ['Salary', 'Freelancing', 'Business', 'Investment', 'Others'],
    expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'Education', 'Travel', 'Others']
  });

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Sync to local storage when state changes
  useEffect(() => { localStorage.setItem('users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('currentUser', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('accounts', JSON.stringify(accounts)); }, [accounts]);
  useEffect(() => { localStorage.setItem('transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('budgets', JSON.stringify(budgets)); }, [budgets]);
  useEffect(() => { localStorage.setItem('goals', JSON.stringify(goals)); }, [goals]);
  useEffect(() => { localStorage.setItem('categories', JSON.stringify(categories)); }, [categories]);

  // Actions
  const register = (userData) => {
    if (users.find(u => u.email === userData.email)) throw new Error("Email already exists");
    const newUser = { id: uuidv4(), ...userData };
    setUsers([...users, newUser]);
    return newUser;
  };

  const login = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) throw new Error("Invalid credentials");
    setCurrentUser(user);
    
    // Seed dummy data if this is the first time
    if (accounts.length === 0) {
      seedDummyData(user.id);
    }
    return user;
  };

  const logout = () => setCurrentUser(null);

  const updateUser = (data) => {
    const updated = { ...currentUser, ...data };
    setCurrentUser(updated);
    setUsers(users.map(u => u.id === updated.id ? updated : u));
  };

  const addAccount = (account) => setAccounts([...accounts, { id: uuidv4(), userId: currentUser.id, ...account }]);
  const updateAccount = (id, data) => setAccounts(accounts.map(a => a.id === id ? { ...a, ...data } : a));
  const deleteAccount = (id) => setAccounts(accounts.filter(a => a.id !== id));

  const addTransaction = (transaction) => {
    const newTx = { id: uuidv4(), userId: currentUser.id, date: new Date().toISOString(), ...transaction };
    setTransactions([newTx, ...transactions]);
    
    // Update account balance
    const account = accounts.find(a => a.id === transaction.accountId);
    if (account) {
      const amount = parseFloat(transaction.amount);
      const newBalance = transaction.type === 'income' 
        ? parseFloat(account.balance) + amount 
        : parseFloat(account.balance) - amount;
      updateAccount(account.id, { balance: newBalance });
    }
  };

  const seedDummyData = (userId) => {
    const defaultAccounts = [
      { id: uuidv4(), userId, name: 'Main Bank', type: 'Bank', balance: 5000 },
      { id: uuidv4(), userId, name: 'Cash Wallet', type: 'Cash', balance: 250 },
      { id: uuidv4(), userId, name: 'Credit Card', type: 'Credit/Debit Card', balance: -500 }
    ];
    setAccounts(defaultAccounts);

    setTransactions([
      { id: uuidv4(), userId, accountId: defaultAccounts[0].id, type: 'income', category: 'Salary', amount: 4000, date: new Date(Date.now() - 5*86400000).toISOString(), note: 'Monthly Salary' },
      { id: uuidv4(), userId, accountId: defaultAccounts[0].id, type: 'expense', category: 'Bills', amount: 120, date: new Date(Date.now() - 4*86400000).toISOString(), note: 'Electricity' },
      { id: uuidv4(), userId, accountId: defaultAccounts[1].id, type: 'expense', category: 'Food', amount: 45, date: new Date(Date.now() - 2*86400000).toISOString(), note: 'Lunch' },
      { id: uuidv4(), userId, accountId: defaultAccounts[2].id, type: 'expense', category: 'Shopping', amount: 150, date: new Date(Date.now() - 1*86400000).toISOString(), note: 'Amazon' }
    ]);

    setBudgets([
      { id: uuidv4(), userId, category: 'Food', limit: 500, month: new Date().toISOString().slice(0, 7) },
      { id: uuidv4(), userId, category: 'Shopping', limit: 300, month: new Date().toISOString().slice(0, 7) }
    ]);

    setGoals([
      { id: uuidv4(), userId, name: 'Emergency Fund', target: 10000, current: 4000, deadline: new Date(Date.now() + 180*86400000).toISOString() },
      { id: uuidv4(), userId, name: 'Vacation', target: 2000, current: 500, deadline: new Date(Date.now() + 90*86400000).toISOString() }
    ]);
  };

  const value = {
    theme, toggleTheme,
    currentUser, register, login, logout, updateUser,
    accounts, addAccount, updateAccount, deleteAccount,
    transactions, addTransaction,
    budgets, setBudgets,
    goals, setGoals,
    categories
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};
