import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useFinance();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      login(email, password);
      toast.success('Logged in successfully');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    }
  };

  const demoLogin = () => {
    try {
      login('demo@budgetsphere.com', 'demo123');
      toast.success('Logged in with Demo Account');
      navigate('/');
    } catch (err) {
      toast.error('Demo account not found. Please register.');
    }
  };

  return (
    <div className="flex items-center justify-center h-full w-full" style={{ minHeight: '100vh' }}>
      <div className="glass p-6 w-full" style={{ maxWidth: '400px' }}>
        <h2 className="text-2xl text-center mb-6">Login to BudgetSphere</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="form-input" required />
          </div>
          <button type="submit" className="btn btn-primary w-full mt-4">Login</button>
        </form>
        <div className="mt-4 text-center">
          <p className="text-sm text-muted">Don't have an account? <Link to="/register" className="text-primary">Register</Link></p>
        </div>
        <div className="mt-6 pt-4 border-t border-color" style={{ borderTop: '1px solid var(--border-color)' }}>
          <button onClick={demoLogin} className="btn btn-secondary w-full">Use Demo Account</button>
        </div>
      </div>
    </div>
  );
};
export default Login;
