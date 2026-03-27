import { useState, useEffect } from 'react';
import { MessageSquare, Send, Loader2, Clock, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'general', label: 'General Question' },
  { value: 'billing', label: 'Billing & Plans' },
  { value: 'bug', label: 'Bug Report' },
  { value: 'feature', label: 'Feature Request' },
  { value: 'account', label: 'Account Issue' },
];

const PLAN_INFO = {
  free: { tier: 'Email Support', responseTime: '48 hours', color: 'text-gray-300', bg: 'bg-dark-800 border border-dark-500/50' },
  pro: { tier: 'Priority Email Support', responseTime: '24 hours', color: 'text-neon-cyan', bg: 'bg-neon-cyan/5 border border-neon-cyan/20' },
  agency: { tier: 'Dedicated Support', responseTime: '4 hours', color: 'text-amber-300', bg: 'bg-amber-500/10 border border-amber-500/20' },
};

const STATUS_STYLES = {
  open: { label: 'Open', icon: AlertCircle, color: 'text-sky-300 bg-sky-500/10 border border-sky-500/20' },
  awaiting_response: { label: 'Awaiting Response', icon: Clock, color: 'text-amber-300 bg-amber-500/10 border border-amber-500/20' },
  resolved: { label: 'Resolved', icon: CheckCircle2, color: 'text-neon-green bg-neon-green/10 border border-neon-green/20' },
  closed: { label: 'Closed', icon: CheckCircle2, color: 'text-gray-400 bg-dark-800 border border-dark-500/50' },
};

export default function Support({ userPlan = 'free' }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [expandedTicket, setExpandedTicket] = useState(null);
  const [replies, setReplies] = useState({});
  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);

  const [form, setForm] = useState({ subject: '', message: '', category: 'general' });
  const planInfo = PLAN_INFO[userPlan] || PLAN_INFO.free;

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      const { data } = await api.get('/support/tickets');
      setTickets(data.tickets || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject || !form.message) {
      toast.error('Subject and message are required');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/support/tickets', form);
      setTickets((prev) => [data.ticket, ...prev]);
      setForm({ subject: '', message: '', category: 'general' });
      setShowNewTicket(false);
      toast.success(data.message || 'Ticket submitted!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const loadReplies = async (ticketId) => {
    if (expandedTicket === ticketId) {
      setExpandedTicket(null);
      return;
    }
    setExpandedTicket(ticketId);
    try {
      const { data } = await api.get(`/support/tickets/${ticketId}`);
      setReplies((prev) => ({ ...prev, [ticketId]: data.replies || [] }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleReply = async (ticketId) => {
    if (!replyText.trim()) return;
    setReplyingTo(ticketId);
    try {
      const { data } = await api.post(`/support/tickets/${ticketId}/reply`, { message: replyText });
      setReplies((prev) => ({
        ...prev,
        [ticketId]: [...(prev[ticketId] || []), data.reply],
      }));
      setReplyText('');
      toast.success('Reply sent');
    } catch (err) {
      toast.error('Failed to send reply');
    } finally {
      setReplyingTo(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-neon-cyan" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-mesh min-h-[calc(100vh-64px)] animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Support</h1>
          <p className="text-gray-500 text-sm mt-1">Get help from our team</p>
        </div>
        <button
          onClick={() => setShowNewTicket(!showNewTicket)}
          className="btn-primary px-5 py-2.5 text-sm"
        >
          <MessageSquare className="w-4 h-4" />
          New Ticket
        </button>
      </div>

      {/* Support Tier Banner */}
      <div className={`${planInfo.bg} rounded-2xl p-5 mb-6 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <HelpCircle className={`w-6 h-6 ${planInfo.color}`} />
          <div>
            <p className={`text-sm font-bold ${planInfo.color}`}>{planInfo.tier}</p>
            <p className="text-xs text-gray-500 mt-0.5">Expected response time: <span className="font-semibold text-gray-300">{planInfo.responseTime}</span></p>
          </div>
        </div>
        {userPlan === 'free' && (
          <a href="/pricing" className="text-xs text-neon-cyan font-semibold hover:underline">
            Upgrade for faster support
          </a>
        )}
      </div>

      {/* New Ticket Form */}
      {showNewTicket && (
        <form onSubmit={handleSubmit} className="glass-card p-6 mb-6 space-y-4">
          <h3 className="text-lg font-bold text-white">Create Support Ticket</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Subject *</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                placeholder="Brief description of your issue"
                className="dark-input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="dark-select w-full"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Message *</label>
            <textarea
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Describe your issue in detail..."
              rows={5}
              className="dark-input resize-none"
              required
            />
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary px-5 py-2.5 text-sm"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
            <button
              type="button"
              onClick={() => setShowNewTicket(false)}
              className="btn-secondary px-5 py-2.5 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Tickets List */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-dark-500/30">
          <h2 className="text-lg font-bold text-white">Your Tickets</h2>
        </div>
        {tickets.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare className="w-12 h-12 text-dark-500 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">No support tickets yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-dark-500/30">
            {tickets.map((ticket) => {
              const status = STATUS_STYLES[ticket.status] || STATUS_STYLES.open;
              const StatusIcon = status.icon;
              const isExpanded = expandedTicket === ticket.id;
              const ticketReplies = replies[ticket.id] || [];

              return (
                <div key={ticket.id}>
                  <button
                    onClick={() => loadReplies(ticket.id)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-dark-600/30 transition-colors text-left"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <StatusIcon className={`w-5 h-5 flex-shrink-0 ${status.color.split(' ')[0]}`} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{ticket.subject}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-gray-500">{ticket.category}</span>
                          <span className="text-xs text-gray-600">·</span>
                          <span className="text-xs text-gray-500">{new Date(ticket.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        ticket.priority === 'urgent' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        ticket.priority === 'high' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' :
                        'bg-dark-800 text-gray-400 border border-dark-500/50'
                      }`}>
                        {ticket.priority}
                      </span>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                    </div>
                  </button>

                  {/* Expanded ticket detail */}
                  {isExpanded && (
                    <div className="px-6 pb-4 bg-dark-800/30">
                      {/* Original message */}
                      <div className="bg-dark-800 border border-dark-500/50 rounded-xl p-4 mb-3">
                        <p className="text-xs text-gray-500 mb-1">Original Message</p>
                        <p className="text-sm text-gray-300 whitespace-pre-wrap">{ticket.message}</p>
                      </div>

                      {/* Replies */}
                      {ticketReplies.map((reply) => (
                        <div
                          key={reply.id}
                          className={`rounded-xl border p-4 mb-3 ${
                            reply.is_staff
                              ? 'bg-neon-cyan/5 border-neon-cyan/20'
                              : 'bg-dark-800 border-dark-500/50'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-xs font-semibold text-gray-300">
                              {reply.is_staff ? 'Support Team' : 'You'}
                            </p>
                            <span className="text-xs text-gray-500">
                              {new Date(reply.created_at).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-300 whitespace-pre-wrap">{reply.message}</p>
                        </div>
                      ))}

                      {/* Reply input */}
                      {ticket.status !== 'closed' && (
                        <div className="flex gap-2 mt-2">
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Type a reply..."
                            className="flex-1 dark-input py-2.5"
                            onKeyDown={(e) => e.key === 'Enter' && handleReply(ticket.id)}
                          />
                          <button
                            onClick={() => handleReply(ticket.id)}
                            disabled={replyingTo === ticket.id || !replyText.trim()}
                            className="btn-primary px-4 py-2.5 text-sm"
                          >
                            {replyingTo === ticket.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
