import { useState, useEffect } from 'react';
import { Loader2, Download, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { supabase } from '../lib/supabase';
import { getFeatures } from '../lib/plans';
import ProposalPreview from '../components/ProposalPreview';
import TemplateSelector from '../components/TemplateSelector';
import toast from 'react-hot-toast';

export default function CreateProposal({ userPlan = 'free' }) {
  const features = getFeatures(userPlan);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generatedData, setGeneratedData] = useState(null);
  const [template, setTemplate] = useState('classic');

  const [form, setForm] = useState({
    your_name: '',
    your_company: '',
    client_name: '',
    client_company: '',
    project_title: '',
    project_description: '',
    budget_range: '',
    timeline: '',
    experience: '',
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
          if (data.full_name) setForm((prev) => ({ ...prev, your_name: data.full_name }));
          if (data.business_name) setForm((prev) => ({ ...prev, your_company: data.business_name }));
        }
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const buildPreviewData = () => ({
    proposal_number: 'PROP-DRAFT',
    date: new Date().toISOString().split('T')[0],
    freelancer_name: form.your_name,
    freelancer_company: form.your_company,
    client_name: form.client_name,
    client_company: form.client_company,
    project_title: form.project_title || 'Project Title',
  });

  const handleGenerate = async () => {
    if (!form.client_name || !form.project_title || !form.project_description) {
      toast.error('Please fill in client name, project title, and description');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/proposal/generate', form);
      setGeneratedData(data.proposalData);
      toast.success('Proposal generated successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to generate proposal');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    const docData = generatedData || buildPreviewData();
    try {
      const { pdf } = await import('@react-pdf/renderer');
      const { ProposalPDF } = await import('../components/PDFDocument');
      const blob = await pdf(<ProposalPDF data={docData} settings={settings} template={template} plan={userPlan} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${docData.proposal_number || 'proposal'}.pdf`;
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
        <h1 className="text-2xl font-bold text-white">Create Proposal</h1>
        <p className="text-gray-500 text-sm mt-1">Describe your project and let AI craft a compelling proposal</p>
      </div>

      {userPlan === 'free' && (
        <div className="mb-6 glass-card p-4 flex items-center justify-between border-neon-cyan/20">
          <div>
            <p className="text-sm font-semibold text-white">Free Plan — {features.proposalsPerMonth} proposals/month</p>
            <p className="text-xs text-gray-500 mt-0.5">Upgrade to Pro for unlimited proposals, custom branding & logo on PDFs</p>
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
            <h2 className="text-lg font-bold text-white">Your Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Your Name</label>
                <input
                  type="text"
                  value={form.your_name}
                  onChange={(e) => updateField('your_name', e.target.value)}
                  placeholder="John Doe"
                  className="dark-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Your Company</label>
                <input
                  type="text"
                  value={form.your_company}
                  onChange={(e) => updateField('your_company', e.target.value)}
                  placeholder="Acme Studio"
                  className="dark-input"
                />
              </div>
            </div>
          </div>

          <div className="glass-card p-6 space-y-5">
            <h2 className="text-lg font-bold text-white">Client & Project</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Client Name</label>
                <input
                  type="text"
                  value={form.client_name}
                  onChange={(e) => updateField('client_name', e.target.value)}
                  placeholder="Client name"
                  className="dark-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Client Company</label>
                <input
                  type="text"
                  value={form.client_company}
                  onChange={(e) => updateField('client_company', e.target.value)}
                  placeholder="Client's company"
                  className="dark-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Project Title</label>
              <input
                type="text"
                value={form.project_title}
                onChange={(e) => updateField('project_title', e.target.value)}
                placeholder="E-commerce Website Redesign"
                className="dark-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Project Description</label>
              <textarea
                value={form.project_description}
                onChange={(e) => updateField('project_description', e.target.value)}
                placeholder="Describe what the client needs in detail..."
                rows={4}
                className="dark-input resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Budget Range</label>
                <input
                  type="text"
                  value={form.budget_range}
                  onChange={(e) => updateField('budget_range', e.target.value)}
                  placeholder="$5,000 - $10,000"
                  className="dark-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Timeline</label>
                <input
                  type="text"
                  value={form.timeline}
                  onChange={(e) => updateField('timeline', e.target.value)}
                  placeholder="4-6 weeks"
                  className="dark-input"
                />
              </div>
            </div>
          </div>

          <div className="glass-card p-6 space-y-5">
            <h2 className="text-lg font-bold text-white">Your Experience</h2>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Relevant Experience</label>
              <textarea
                value={form.experience}
                onChange={(e) => updateField('experience', e.target.value)}
                placeholder="Describe your relevant experience, past projects, skills..."
                rows={4}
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
          <ProposalPreview data={previewData} settings={settings} plan={userPlan} template={template} />
        </div>
      </div>
    </div>
  );
}
