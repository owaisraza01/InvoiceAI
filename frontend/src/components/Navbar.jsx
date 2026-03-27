import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, FileText, LogOut, Settings, LayoutDashboard, Users, Key, HelpCircle, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import PlanBadge from './PlanBadge';

export default function Navbar({ user, profile }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const navLinkClass = (path) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
      isActive(path)
        ? 'bg-neon-cyan/10 text-neon-cyan shadow-sm shadow-neon-cyan/10'
        : 'text-gray-400 hover:text-white hover:bg-dark-600/50'
    }`;

  const iconBtnClass = (path) =>
    `p-2 rounded-lg transition-all duration-300 ${
      isActive(path)
        ? 'text-neon-cyan bg-neon-cyan/10'
        : 'text-gray-500 hover:text-neon-cyan hover:bg-dark-600/50'
    }`;

  if (!user) {
    return (
      <nav className="sticky top-0 z-50 bg-dark-900/80 backdrop-blur-xl border-b border-dark-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="relative">
                <FileText className="w-8 h-8 text-neon-cyan transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(0,240,255,0.5)]" />
              </div>
              <span className="text-xl font-bold text-white">Invoice<span className="text-neon-cyan">AI</span></span>
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link to="/pricing" className="text-gray-400 hover:text-neon-cyan transition-all duration-300 text-sm font-medium">Pricing</Link>
              <Link to="/login" className="text-gray-400 hover:text-white transition-all duration-300 text-sm font-medium">Log in</Link>
              <Link to="/signup" className="btn-primary px-5 py-2 text-sm">
                <Sparkles className="w-4 h-4" />
                Get Started
              </Link>
            </div>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-gray-400">
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="md:hidden border-t border-dark-500/30 bg-dark-900/95 backdrop-blur-xl px-4 py-4 space-y-3 animate-slide-down">
            <Link to="/pricing" className="block text-gray-400 hover:text-neon-cyan px-3 py-2 rounded-lg" onClick={() => setMobileOpen(false)}>Pricing</Link>
            <Link to="/login" className="block text-gray-400 hover:text-white px-3 py-2 rounded-lg" onClick={() => setMobileOpen(false)}>Log in</Link>
            <Link to="/signup" className="block btn-primary px-4 py-2.5 text-center text-sm" onClick={() => setMobileOpen(false)}>Get Started</Link>
          </div>
        )}
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-50 bg-dark-900/80 backdrop-blur-xl border-b border-dark-500/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="relative">
              <FileText className="w-8 h-8 text-neon-cyan transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(0,240,255,0.5)]" />
            </div>
            <span className="text-xl font-bold text-white">Invoice<span className="text-neon-cyan">AI</span></span>
          </Link>
          <div className="hidden md:flex items-center gap-1">
            <Link to="/dashboard" className={navLinkClass('/dashboard')}>
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
            <Link to="/create-invoice" className={navLinkClass('/create-invoice')}>
              New Invoice
            </Link>
            <Link to="/create-proposal" className={navLinkClass('/create-proposal')}>
              New Proposal
            </Link>
          </div>
          <div className="hidden md:flex items-center gap-1">
            <Link to="/pricing">
              <PlanBadge plan={profile?.plan || 'free'} />
            </Link>
            <Link to="/support" className={iconBtnClass('/support')} title="Support">
              <HelpCircle className="w-5 h-5" />
            </Link>
            <Link to="/team" className={iconBtnClass('/team')} title="Team">
              <Users className="w-5 h-5" />
            </Link>
            <Link to="/api-keys" className={iconBtnClass('/api-keys')} title="API Keys">
              <Key className="w-5 h-5" />
            </Link>
            <Link to="/settings" className={iconBtnClass('/settings')} title="Settings">
              <Settings className="w-5 h-5" />
            </Link>
            <button onClick={handleLogout} className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-all duration-300" title="Log out">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-gray-400">
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="md:hidden border-t border-dark-500/30 bg-dark-900/95 backdrop-blur-xl px-4 py-4 space-y-1 animate-slide-down">
          <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-neon-cyan hover:bg-dark-600/50 transition-all" onClick={() => setMobileOpen(false)}>
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </Link>
          <Link to="/create-invoice" className="block px-3 py-2.5 rounded-lg text-gray-300 hover:text-neon-cyan hover:bg-dark-600/50 transition-all" onClick={() => setMobileOpen(false)}>New Invoice</Link>
          <Link to="/create-proposal" className="block px-3 py-2.5 rounded-lg text-gray-300 hover:text-neon-cyan hover:bg-dark-600/50 transition-all" onClick={() => setMobileOpen(false)}>New Proposal</Link>
          <div className="border-t border-dark-500/30 my-2" />
          <Link to="/team" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-neon-cyan hover:bg-dark-600/50 transition-all" onClick={() => setMobileOpen(false)}>
            <Users className="w-4 h-4" /> Team
          </Link>
          <Link to="/api-keys" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-neon-cyan hover:bg-dark-600/50 transition-all" onClick={() => setMobileOpen(false)}>
            <Key className="w-4 h-4" /> API Keys
          </Link>
          <Link to="/support" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-neon-cyan hover:bg-dark-600/50 transition-all" onClick={() => setMobileOpen(false)}>
            <HelpCircle className="w-4 h-4" /> Support
          </Link>
          <div className="border-t border-dark-500/30 my-2" />
          <Link to="/pricing" className="block px-3 py-2.5 rounded-lg text-neon-cyan font-medium hover:bg-neon-cyan/10 transition-all" onClick={() => setMobileOpen(false)}>Upgrade Plan</Link>
          <Link to="/settings" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-neon-cyan hover:bg-dark-600/50 transition-all" onClick={() => setMobileOpen(false)}>
            <Settings className="w-4 h-4" /> Settings
          </Link>
          <div className="px-3 py-2"><PlanBadge plan={profile?.plan || 'free'} /></div>
          <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-400/10 w-full transition-all">
            <LogOut className="w-4 h-4" /> Log out
          </button>
        </div>
      )}
    </nav>
  );
}
