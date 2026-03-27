import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Plus, Trash2, Loader2, Mail, Shield, Lock, Crown } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

const ROLES = [
  { value: 'admin', label: 'Admin', desc: 'Full access to all features' },
  { value: 'member', label: 'Member', desc: 'Create invoices & proposals' },
  { value: 'viewer', label: 'Viewer', desc: 'View only access' },
];

export default function TeamManagement({ userPlan = 'free' }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', name: '', role: 'member' });

  const isAgency = userPlan === 'agency';

  useEffect(() => {
    if (isAgency) loadMembers();
    else setLoading(false);
  }, [isAgency]);

  const loadMembers = async () => {
    try {
      const { data } = await api.get('/team/members');
      setMembers(data.members || []);
    } catch (err) {
      if (err.status !== 403) toast.error('Failed to load team');
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteForm.email) {
      toast.error('Email is required');
      return;
    }
    setInviting(true);
    try {
      const { data } = await api.post('/team/invite', inviteForm);
      setMembers((prev) => [data.member, ...prev]);
      setInviteForm({ email: '', name: '', role: 'member' });
      setShowInviteForm(false);
      toast.success('Team member invited!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to invite');
    } finally {
      setInviting(false);
    }
  };

  const handleRemove = async (id) => {
    if (!confirm('Remove this team member?')) return;
    try {
      await api.delete(`/team/members/${id}`);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      toast.success('Member removed');
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await api.put(`/team/members/${id}`, { role });
      setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));
      toast.success('Role updated');
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-neon-cyan" />
      </div>
    );
  }

  // Gate for non-agency users
  if (!isAgency) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center bg-mesh min-h-[calc(100vh-64px)] animate-fade-in">
        <div className="w-16 h-16 bg-neon-cyan/10 border border-neon-cyan/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8 text-neon-cyan" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-3">Team Management</h1>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          Invite team members, assign roles, and collaborate on invoices and proposals.
          This feature is available on the Agency plan.
        </p>
        <Link
          to="/pricing"
          className="btn-primary px-6 py-3"
        >
          <Crown className="w-5 h-5" />
          Upgrade to Agency
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-mesh min-h-[calc(100vh-64px)] animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Team Management</h1>
          <p className="text-gray-500 text-sm mt-1">{members.length}/10 team members</p>
        </div>
        <button
          onClick={() => setShowInviteForm(!showInviteForm)}
          className="btn-primary px-5 py-2.5 text-sm"
        >
          <Plus className="w-4 h-4" />
          Invite Member
        </button>
      </div>

      {/* Invite Form */}
      {showInviteForm && (
        <form onSubmit={handleInvite} className="glass-card p-6 mb-6">
          <h3 className="text-lg font-bold text-white mb-4">Invite New Member</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email *</label>
              <input
                type="email"
                value={inviteForm.email}
                onChange={(e) => setInviteForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="member@company.com"
                className="dark-input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Name</label>
              <input
                type="text"
                value={inviteForm.name}
                onChange={(e) => setInviteForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="John Doe"
                className="dark-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Role</label>
              <select
                value={inviteForm.role}
                onChange={(e) => setInviteForm((p) => ({ ...p, role: e.target.value }))}
                className="dark-select w-full"
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              type="submit"
              disabled={inviting}
              className="btn-primary px-5 py-2.5 text-sm"
            >
              {inviting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
              {inviting ? 'Inviting...' : 'Send Invite'}
            </button>
            <button
              type="button"
              onClick={() => setShowInviteForm(false)}
              className="btn-secondary px-5 py-2.5 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Members List */}
      <div className="glass-card overflow-hidden">
        {members.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-dark-500 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">No team members yet. Invite your first member!</p>
          </div>
        ) : (
          <div className="divide-y divide-dark-500/30">
            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between px-6 py-4 hover:bg-dark-600/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-neon-cyan/10 border border-neon-cyan/20 flex items-center justify-center text-neon-cyan font-bold text-sm">
                    {(member.name || member.email)[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{member.name || 'No name'}</p>
                    <p className="text-xs text-gray-500">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    member.status === 'invited'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : 'bg-neon-green/10 text-neon-green border border-neon-green/20'
                  }`}>
                    {member.status === 'invited' ? 'Pending' : 'Active'}
                  </span>
                  <select
                    value={member.role}
                    onChange={(e) => handleRoleChange(member.id, e.target.value)}
                    className="text-xs bg-dark-800 border border-dark-500/50 text-white rounded-lg px-2 py-1.5 focus:border-neon-cyan/50 outline-none"
                  >
                    {ROLES.map((r) => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleRemove(member.id)}
                    className="p-1.5 text-gray-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Role Descriptions */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        {ROLES.map((r) => (
          <div key={r.value} className="glass-card p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-neon-cyan" />
              <p className="text-sm font-semibold text-white">{r.label}</p>
            </div>
            <p className="text-xs text-gray-500">{r.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
