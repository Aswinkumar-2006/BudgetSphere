import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Moon, Sun, Bell, User } from 'lucide-react';
import './Header.css';

const Header = () => {
  const { theme, toggleTheme, currentUser } = useFinance();

  return (
    <header className="app-header glass">
      <div className="header-left">
        <h1 className="text-xl">Welcome back, {currentUser?.name || 'User'}! 👋</h1>
        <p className="text-muted text-sm">Here's your financial overview</p>
      </div>
      
      <div className="header-right">
        <button className="btn-icon" onClick={toggleTheme} aria-label="Toggle Theme">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        
        <button className="btn-icon" aria-label="Notifications">
          <Bell size={20} />
        </button>
        
        <div className="user-profile">
          <div className="avatar">
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : <User size={20} />}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
