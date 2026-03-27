import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Key, Plus, Trash2, Loader2, Copy, Check, Lock, Crown, Eye, EyeOff } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function ApiKeys({ userPlan = 'free' }) {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [revealedKey, setRevealedKey] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const isAgency = userPlan === 'agency';

  useEffect(() => {
    if (isAgency) loadKeys();
    else setLoading(false);
  }, [isAgency]);

  const loadKeys = async () => {
    try {
      const { data } = await api.get('/apikeys');
      setKeys(data.keys || []);
    } catch (err) {
      if (err.status !== 403) toast.error('Failed to load API keys');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post('/apikeys', { name: newKeyName || 'Default' });
      setKeys((prev) => [{ ...data.key, _fullKey: data.key.full_key }, ...prev]);
      setRevealedKey(data.key.id);
      setNewKeyName('');
      setShowCreateForm(false);
      toast.success('API key created! Copy it now — it won\'t be shown again.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create key');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Revoke this API key? Any integrations using it will stop working.')) return;
    try {
      await api.delete(`/apikeys/${id}`);
      setKeys((prev) => prev.filter((k) => k.id !== id));
      toast.success('API key revoked');
    } catch (err) {
      toast.error('Failed to revoke key');
    }
  };

  const copyKey = (key, id) => {
    navigator.clipboard.writeText(key);
    setCopiedId(id);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-neon-cyan" />
      </div>
    );
  }

  if (!isAgency) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center bg-mesh min-h-[calc(100vh-64px)] animate-fade-in">
        <div className="w-16 h-16 bg-neon-cyan/10 border border-neon-cyan/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8 text-neon-cyan" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-3">API Access</h1>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          Generate API keys to programmatically create invoices and proposals.
          Integrate InvoiceAI into your workflow. Available on the Agency plan.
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
          <h1 className="text-2xl font-bold text-white">API Keys</h1>
          <p className="text-gray-500 text-sm mt-1">{keys.length}/5 keys created</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          disabled={keys.length >= 5}
          className="btn-primary px-5 py-2.5 text-sm disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          New Key
        </button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <form onSubmit={handleCreate} className="glass-card p-6 mb-6">
          <h3 className="text-lg font-bold text-white mb-4">Create API Key</h3>
          <div className="flex gap-3">
            <input
              type="text"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder="Key name (e.g. Production, Testing)"
              className="flex-1 dark-input"
            />
            <button
              type="submit"
              disabled={creating}
              className="btn-primary px-5 py-3 text-sm"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />}
              {creating ? 'Creating...' : 'Generate'}
            </button>
          </div>
        </form>
      )}

      {/* Keys List */}
      <div className="glass-card overflow-hidden">
        {keys.length === 0 ? (
          <div className="p-12 text-center">
            <Key className="w-12 h-12 text-dark-500 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">No API keys yet. Create your first key to get started.</p>
          </div>
        ) : (
          <div className="divide-y divide-dark-500/30">
            {keys.map((key) => (
              <div key={key.id} className="px-6 py-4 hover:bg-dark-600/30 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-neon-cyan/10 border border-neon-cyan/20 flex items-center justify-center">
                      <Key className="w-5 h-5 text-neon-cyan" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{key.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Created {new Date(key.created_at).toLocaleDateString()}
                        {key.last_used_at && ` · Last used ${new Date(key.last_used_at).toLocaleDateString()}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {key._fullKey ? (
                      <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-1.5">
                        <code className="text-xs font-mono text-amber-300">
                          {revealedKey === key.id ? key._fullKey : key.key_prefix}
                        </code>
                        <button
                          onClick={() => setRevealedKey(revealedKey === key.id ? null : key.id)}
                          className="text-amber-300 hover:text-amber-200"
                        >
                          {revealedKey === key.id ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => copyKey(key._fullKey, key.id)}
                          className="text-amber-300 hover:text-amber-200"
                        >
                          {copiedId === key.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    ) : (
                      <code className="text-xs font-mono text-gray-500 bg-dark-800 border border-dark-500/50 px-3 py-1.5 rounded-lg">{key.key_prefix}</code>
                    )}
                    <button
                      onClick={() => handleDelete(key.id)}
                      className="p-1.5 text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* API Documentation */}
      <div className="mt-8 glass-card p-6">
        <h3 className="text-lg font-bold text-white mb-4">Quick Start</h3>
        <p className="text-sm text-gray-500 mb-4">Use your API key in the <code className="bg-dark-800 border border-dark-500/50 px-1.5 py-0.5 rounded text-xs text-gray-300">Authorization</code> header:</p>
        <div className="bg-dark-950 rounded-xl p-4 overflow-x-auto border border-dark-500/50">
          <pre className="text-sm text-green-400 font-mono whitespace-pre">{`curl -X POST ${window.location.origin}/api/invoice/generate \\
  -H "Authorization: Bearer inv_your_api_key_here" \\
  -H "Content-Type: application/json" \\
  -d '{
    "business_name": "Acme Corp",
    "client_name": "John Doe",
    "client_email": "john@example.com",
    "project_description": "Web development project",
    "services": [{"name": "Development", "quantity": 1, "rate": 5000}]
  }'`}</pre>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="bg-dark-800 border border-dark-500/50 rounded-xl p-4">
            <p className="text-xs font-semibold text-white mb-1">POST /api/invoice/generate</p>
            <p className="text-xs text-gray-500">Generate an AI-powered invoice</p>
          </div>
          <div className="bg-dark-800 border border-dark-500/50 rounded-xl p-4">
            <p className="text-xs font-semibold text-white mb-1">POST /api/proposal/generate</p>
            <p className="text-xs text-gray-500">Generate an AI-powered proposal</p>
          </div>
        </div>
      </div>
    </div>
  );
}
