import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { User, Mail, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { currentUser, updateUser } = useFinance();
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      updateUser(formData);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error('Failed to update profile');
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <h2>Profile & Settings</h2>

      <div className="glass p-6">
        <div className="flex items-center gap-6 mb-8 pb-8 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <div className="avatar" style={{ width: '80px', height: '80px', fontSize: '2rem' }}>
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : <User size={40} />}
          </div>
          <div>
            <h3 className="text-2xl m-0">{currentUser?.name}</h3>
            <p className="text-muted flex items-center gap-2 mt-1">
              <Mail size={16} /> {currentUser?.email}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
          <h4 className="text-lg mb-2">Personal Information</h4>
          
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-muted" size={18} />
              <input 
                type="text" 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                className="form-input w-full" 
                style={{ paddingLeft: '2.5rem' }}
                required 
              />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-muted" size={18} />
              <input 
                type="email" 
                value={formData.email} 
                onChange={e => setFormData({...formData, email: e.target.value})} 
                className="form-input w-full" 
                style={{ paddingLeft: '2.5rem' }}
                required 
                disabled // Changing email usually requires more complex flows, disabled for simplicity
              />
            </div>
            <span className="text-xs text-muted mt-1">Email address cannot be changed currently.</span>
          </div>

          <button type="submit" className="btn btn-primary mt-4 self-start">
            <Save size={18} /> Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
