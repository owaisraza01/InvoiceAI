import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Send, DollarSign, Clock, Plus, MoreHorizontal, Loader2, Zap, ArrowRight } from 'lucide-react';
import api from '../lib/api';
import { getFeatures } from '../lib/plans';
import toast from 'react-hot-toast';

export default function Dashboard({ userPlan = 'free' }) {
  const features = getFeatures(userPlan);
  const [invoices, setInvoices] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [invRes, propRes] = await Promise.all([
        api.get('/invoice/list'),
        api.get('/proposal/list'),
      ]);
      setInvoices(invRes.data.invoices || []);
      setProposals(propRes.data.proposals || []);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/invoice/${id}/status`, { status });
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, status } : inv))
      );
      toast.success(`Invoice marked as ${status}`);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const totalInvoices = invoices.length;
  const totalProposals = proposals.length;
  const unpaidAmount = invoices
    .filter((inv) => inv.status !== 'paid')
    .reduce((sum, inv) => sum + (inv.amount || 0), 0);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-neon-cyan" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-mesh min-h-[calc(100vh-64px)] animate-fade-in">
      {/* Quick Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Overview of your invoices and proposals</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/create-invoice"
            className="btn-primary px-5 py-2.5 text-sm"
          >
            <Plus className="w-4 h-4" />
            New Invoice
          </Link>
          <Link
            to="/create-proposal"
            className="btn-secondary px-5 py-2.5 text-sm"
          >
            <Plus className="w-4 h-4" />
            New Proposal
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={<FileText className="w-5 h-5" />} label="Total Invoices" value={totalInvoices} color="text-neon-cyan" glow="shadow-neon-cyan" />
        <StatCard icon={<Send className="w-5 h-5" />} label="Total Proposals" value={totalProposals} color="text-neon-green" glow="shadow-neon-cyan" />
        <StatCard icon={<DollarSign className="w-5 h-5" />} label="Unpaid Amount" value={`$${unpaidAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} color="text-neon-violet" glow="shadow-neon-violet" />
      </div>

      {/* Upgrade Banner (Free plan only) */}
      {userPlan === 'free' && (
        <div className="mb-8 relative overflow-hidden rounded-2xl border border-neon-cyan/20 bg-gradient-to-r from-dark-800 via-dark-700 to-dark-800 p-6 shadow-neon-cyan">
          <div className="absolute top-0 right-0 w-64 h-64 bg-neon-cyan/5 rounded-full blur-[80px]" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-neon-cyan/10 border border-neon-cyan/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Zap className="w-6 h-6 text-neon-cyan" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Upgrade to Pro</h3>
                <p className="text-gray-400 text-sm mt-1">
                  You're on the Free plan ({features.invoicesPerMonth} invoices, {features.proposalsPerMonth} proposals/month). 
                  Unlock unlimited generation, custom branding, logo on PDFs, and more.
                </p>
              </div>
            </div>
            <Link
              to="/pricing"
              className="btn-primary px-5 py-2.5 text-sm flex-shrink-0"
            >
              View Plans
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Recent Invoices */}
      <div className="glass-card mb-8 overflow-hidden">
        <div className="px-6 py-4 border-b border-dark-500/30 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Recent Invoices</h2>
          <Link to="/create-invoice" className="text-sm text-neon-cyan font-medium hover:underline">
            View all
          </Link>
        </div>
        {invoices.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-dark-500 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No invoices yet</p>
            <p className="text-gray-600 text-sm mt-1">Create your first AI-generated invoice</p>
            <Link
              to="/create-invoice"
              className="btn-primary px-5 py-2.5 text-sm mt-4"
            >
              <Plus className="w-4 h-4" />
              Create Invoice
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-3 font-medium">Client</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-500/30">
                {invoices.slice(0, 10).map((inv) => (
                  <tr key={inv.id} className="hover:bg-dark-600/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white text-sm">{inv.client_name}</p>
                      {inv.client_email && (
                        <p className="text-xs text-gray-500">{inv.client_email}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-white">
                      {formatCurrency(inv.amount, inv.currency)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(inv.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        {inv.status !== 'paid' && (
                          <button
                            onClick={() => updateStatus(inv.id, 'paid')}
                            className="text-xs bg-neon-green/10 text-neon-green border border-neon-green/20 px-3 py-1.5 rounded-lg hover:bg-neon-green/20 font-medium transition-all"
                          >
                            Mark Paid
                          </button>
                        )}
                        {inv.status === 'paid' && (
                          <button
                            onClick={() => updateStatus(inv.id, 'pending')}
                            className="text-xs bg-dark-600/50 text-gray-400 border border-dark-500/50 px-3 py-1.5 rounded-lg hover:bg-dark-600 font-medium transition-all"
                          >
                            Unpaid
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Proposals */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-dark-500/30 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Recent Proposals</h2>
          <Link to="/create-proposal" className="text-sm text-neon-cyan font-medium hover:underline">
            View all
          </Link>
        </div>
        {proposals.length === 0 ? (
          <div className="p-12 text-center">
            <Send className="w-12 h-12 text-dark-500 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No proposals yet</p>
            <p className="text-gray-600 text-sm mt-1">Generate your first AI proposal</p>
            <Link
              to="/create-proposal"
              className="btn-primary px-5 py-2.5 text-sm mt-4"
            >
              <Plus className="w-4 h-4" />
              Create Proposal
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-3 font-medium">Client</th>
                  <th className="px-6 py-3 font-medium">Project</th>
                  <th className="px-6 py-3 font-medium">Budget</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-500/30">
                {proposals.slice(0, 10).map((prop) => (
                  <tr key={prop.id} className="hover:bg-dark-600/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-white">{prop.client_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-400">{prop.project_title}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-white">{prop.budget || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(prop.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, glow }) {
  return (
    <div className={`glass-card p-6 hover:${glow} transition-all duration-500`}>
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-dark-600/50 border border-dark-500/50 ${color}`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const config = {
    paid: { bg: 'bg-neon-green/10 border-neon-green/20', text: 'text-neon-green', dot: 'bg-neon-green' },
    pending: { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-400', dot: 'bg-amber-400' },
    unpaid: { bg: 'bg-red-500/10 border-red-500/20', text: 'text-red-400', dot: 'bg-red-400' },
  };
  const c = config[status] || config.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
}

function formatCurrency(amount, currency = 'USD') {
  const symbols = { USD: '$', EUR: '€', GBP: '£', PKR: 'Rs ' };
  const symbol = symbols[currency] || '$';
  return `${symbol}${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
}
