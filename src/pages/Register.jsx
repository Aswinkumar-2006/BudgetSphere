import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { register, login } = useFinance();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      register({ name, email, password });
      login(email, password);
      toast.success('Registered successfully');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    }
  };

  return (
    <div className="flex items-center justify-center h-full w-full" style={{ minHeight: '100vh' }}>
      <div className="glass p-6 w-full" style={{ maxWidth: '400px' }}>
        <h2 className="text-2xl text-center mb-6">Create an Account</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="form-input" required />
          </div>
          <button type="submit" className="btn btn-primary w-full mt-4">Register</button>
        </form>
        <div className="mt-4 text-center">
          <p className="text-sm text-muted">Already have an account? <Link to="/login" className="text-primary">Login</Link></p>
        </div>
      </div>
    </div>
  );
};
export default Register;
