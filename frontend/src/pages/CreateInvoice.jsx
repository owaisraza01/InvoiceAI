import { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, Download, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { supabase } from '../lib/supabase';
import { getFeatures } from '../lib/plans';
import InvoicePreview from '../components/InvoicePreview';
import TemplateSelector from '../components/TemplateSelector';
import toast from 'react-hot-toast';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'PKR'];

export default function CreateInvoice({ userPlan = 'free' }) {
  const features = getFeatures(userPlan);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generatedData, setGeneratedData] = useState(null);
  const [template, setTemplate] = useState('classic');

  const [form, setForm] = useState({
    business_name: '',
    client_name: '',
    client_email: '',
    project_description: '',
    services: [{ name: '', quantity: 1, rate: 0 }],
    due_date: '',
    notes: '',
    currency: 'USD',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('users').select('*').eq('id', user.id).single();
        if (data) {
          setSettings(data);
          if (data.business_name) {
            setForm((prev) => ({ ...prev, business_name: data.business_name }));
          }
        }
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateService = (index, field, value) => {
    setForm((prev) => {
      const services = [...prev.services];
      services[index] = { ...services[index], [field]: value };
      return { ...prev, services };
    });
  };

  const addService = () => {
    setForm((prev) => ({
      ...prev,
      services: [...prev.services, { name: '', quantity: 1, rate: 0 }],
    }));
  };

  const removeService = (index) => {
    if (form.services.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index),
    }));
  };

  const buildPreviewData = () => {
    const lineItems = form.services.map((s) => ({
      description: s.name || 'Service',
      quantity: Number(s.quantity) || 0,
      rate: Number(s.rate) || 0,
      amount: (Number(s.quantity) || 0) * (Number(s.rate) || 0),
    }));
    const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
    return {
      business_name: form.business_name,
      client_name: form.client_name,
      client_email: form.client_email,
      invoice_number: 'INV-DRAFT',
      issue_date: new Date().toISOString().split('T')[0],
      due_date: form.due_date,
      line_items: lineItems,
      subtotal,
      tax: 0,
      total: subtotal,
      currency: form.currency,
      notes: form.notes,
    };
  };

  const handleGenerate = async () => {
    if (!form.client_name || !form.business_name) {
      toast.error('Please fill in business name and client name');
      return;
    }
    if (form.services.every((s) => !s.name)) {
      toast.error('Please add at least one service');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/invoice/generate', form);
      setGeneratedData(data.invoiceData);
      toast.success('Invoice generated successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to generate invoice');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    const docData = generatedData || buildPreviewData();
    try {
      const { pdf } = await import('@react-pdf/renderer');
      const { InvoicePDF } = await import('../components/PDFDocument');
      const blob = await pdf(<InvoicePDF data={docData} settings={settings} template={template} plan={userPlan} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${docData.invoice_number || 'invoice'}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('PDF downloaded!');
    } catch (err) {
      toast.error('Failed to generate PDF');
      console.error(err);
    }
  };

  const previewData = generatedData || buildPreviewData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-mesh min-h-[calc(100vh-64px)] animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Create Invoice</h1>
        <p className="text-gray-500 text-sm mt-1">Fill in the details and let AI generate a professional invoice</p>
      </div>

      {userPlan === 'free' && (
        <div className="mb-6 glass-card p-4 flex items-center justify-between border-neon-cyan/20">
          <div>
            <p className="text-sm font-semibold text-white">Free Plan — {features.invoicesPerMonth} invoices/month</p>
            <p className="text-xs text-gray-500 mt-0.5">Upgrade to Pro for unlimited invoices, custom branding & logo on PDFs</p>
          </div>
          <Link to="/pricing" className="btn-primary text-sm px-4 py-2 flex-shrink-0">
            Upgrade
          </Link>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="space-y-6">
          <div className="glass-card p-6 space-y-5">
            <h2 className="text-lg font-bold text-white">Business & Client Info</h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Your Business Name</label>
              <input
                type="text"
                value={form.business_name}
                onChange={(e) => updateField('business_name', e.target.value)}
                placeholder="Acme Studio"
                className="dark-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Client Name</label>
                <input
                  type="text"
                  value={form.client_name}
                  onChange={(e) => updateField('client_name', e.target.value)}
                  placeholder="Client or Company name"
                  className="dark-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Client Email</label>
                <input
                  type="email"
                  value={form.client_email}
                  onChange={(e) => updateField('client_email', e.target.value)}
                  placeholder="client@example.com"
                  className="dark-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Project Description</label>
              <textarea
                value={form.project_description}
                onChange={(e) => updateField('project_description', e.target.value)}
                placeholder="Brief description of the project..."
                rows={3}
                className="dark-input resize-none"
              />
            </div>
          </div>

          <div className="glass-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Services</h2>
              <button
                onClick={addService}
                className="inline-flex items-center gap-1.5 text-sm text-neon-cyan font-medium hover:underline"
              >
                <Plus className="w-4 h-4" />
                Add Service
              </button>
            </div>

            {form.services.map((service, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    value={service.name}
                    onChange={(e) => updateService(i, 'name', e.target.value)}
                    placeholder="Service name"
                    className="dark-input"
                  />
                </div>
                <div className="w-20">
                  <input
                    type="number"
                    value={service.quantity}
                    onChange={(e) => updateService(i, 'quantity', e.target.value)}
                    placeholder="Qty"
                    min="1"
                    className="dark-input text-center px-2"
                  />
                </div>
                <div className="w-28">
                  <input
                    type="number"
                    value={service.rate}
                    onChange={(e) => updateService(i, 'rate', e.target.value)}
                    placeholder="Rate"
                    min="0"
                    className="dark-input px-2"
                  />
                </div>
                <button
                  onClick={() => removeService(i)}
                  disabled={form.services.length <= 1}
                  className="p-3 text-gray-500 hover:text-red-400 disabled:opacity-30 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="glass-card p-6 space-y-5">
            <h2 className="text-lg font-bold text-white">Additional Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Due Date</label>
                <input
                  type="date"
                  value={form.due_date}
                  onChange={(e) => updateField('due_date', e.target.value)}
                  className="dark-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Currency</label>
                <select
                  value={form.currency}
                  onChange={(e) => updateField('currency', e.target.value)}
                  className="dark-select w-full"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Notes (optional)</label>
              <textarea
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Any additional notes..."
                rows={2}
                className="dark-input resize-none"
              />
            </div>
          </div>

          {/* Template Selector */}
          <TemplateSelector selected={template} onSelect={setTemplate} plan={userPlan} />

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="flex-1 btn-primary py-3.5 text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate with AI
                </>
              )}
            </button>
            {generatedData && (
              <button
                onClick={handleDownloadPDF}
                className="btn-secondary px-6 py-3.5 text-sm"
              >
                <Download className="w-5 h-5" />
                PDF
              </button>
            )}
          </div>
        </div>

        {/* Preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <InvoicePreview data={previewData} settings={settings} plan={userPlan} template={template} />
        </div>
      </div>
    </div>
  );
}
