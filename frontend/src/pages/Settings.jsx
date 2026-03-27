import { useState, useEffect } from 'react';
import { Loader2, Save, Upload, Palette, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { getFeatures, isPaid } from '../lib/plans';
import toast from 'react-hot-toast';

export default function Settings({ userPlan = 'free' }) {
  const features = getFeatures(userPlan);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    business_name: '',
    email: '',
    phone: '',
    address: '',
    logo_url: '',
    brand_color: '#6C63FF',
    payment_details: '',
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
          setForm({
            business_name: data.business_name || '',
            email: data.email || '',
            phone: data.phone || '',
            address: data.address || '',
            logo_url: data.logo_url || '',
            brand_color: data.brand_color || '#6C63FF',
            payment_details: data.payment_details || '',
          });
        }
      }
    } catch (err) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size must be under 2MB');
      return;
    }

    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const ext = file.name.split('.').pop();
      const path = `logos/${user.id}/logo.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('assets')
        .upload(path, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('assets')
        .getPublicUrl(path);

      setForm((prev) => ({ ...prev, logo_url: publicUrl }));
      toast.success('Logo uploaded!');
    } catch (err) {
      toast.error('Failed to upload logo');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase
        .from('users')
        .update({
          business_name: form.business_name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          logo_url: form.logo_url,
          brand_color: form.brand_color,
          payment_details: form.payment_details,
        })
        .eq('id', user.id);

      if (error) throw error;
      toast.success('Settings saved successfully!');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-mesh min-h-[calc(100vh-64px)] animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Configure your business details for invoices and proposals</p>
      </div>

      <div className="space-y-6">
        {/* Business Info */}
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-lg font-bold text-white">Business Information</h2>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Business Name</label>
            <input
              type="text"
              value={form.business_name}
              onChange={(e) => updateField('business_name', e.target.value)}
              placeholder="Your Business Name"
              className="dark-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="hello@business.com"
                className="dark-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="+1 (555) 123-4567"
                className="dark-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Address</label>
            <textarea
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
              placeholder="123 Main St, City, State, ZIP"
              rows={2}
              className="dark-input resize-none"
            />
          </div>
        </div>

        {/* Branding */}
        <div className="relative glass-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Branding</h2>
            {!features.customBranding && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-neon-violet/10 text-neon-violet border border-neon-violet/20 px-3 py-1 rounded-full">
                <Lock className="w-3 h-3" /> Pro Feature
              </span>
            )}
          </div>

          {!features.customBranding && (
            <div className="bg-dark-800 border border-neon-cyan/20 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white">Unlock Custom Branding</p>
                <p className="text-xs text-gray-500 mt-0.5">Add your logo, brand colors, and custom styling to all PDFs</p>
              </div>
              <Link to="/pricing" className="btn-primary text-sm px-4 py-2 flex-shrink-0">
                Upgrade
              </Link>
            </div>
          )}

          {/* Logo */}
          <div className={!features.logoOnPdf ? 'opacity-50 pointer-events-none select-none' : ''}>
            <label className="block text-sm font-medium text-gray-300 mb-3">Logo</label>
            <div className="flex items-center gap-4">
              {form.logo_url ? (
                <div className="w-20 h-20 rounded-xl border border-dark-500/50 overflow-hidden flex items-center justify-center bg-dark-800">
                  <img src={form.logo_url} alt="Logo" className="max-w-full max-h-full object-contain" />
                </div>
              ) : (
                <div className="w-20 h-20 rounded-xl border-2 border-dashed border-dark-500/50 flex items-center justify-center bg-dark-800">
                  <Upload className="w-6 h-6 text-gray-600" />
                </div>
              )}
              <div>
                <label className="btn-secondary px-4 py-2.5 text-sm cursor-pointer">
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Upload Logo
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                    disabled={uploading || !features.logoOnPdf}
                  />
                </label>
                <p className="text-xs text-gray-600 mt-1.5">PNG, JPG, or SVG. Max 2MB.</p>
              </div>
            </div>
          </div>

          {/* Brand Color */}
          <div className={!features.brandColors ? 'opacity-50 pointer-events-none select-none' : ''}>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Brand Color</label>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="color"
                  value={form.brand_color}
                  onChange={(e) => updateField('brand_color', e.target.value)}
                  disabled={!features.brandColors}
                  className="w-12 h-12 rounded-xl border border-dark-500/50 cursor-pointer p-1 bg-dark-800"
                />
              </div>
              <input
                type="text"
                value={form.brand_color}
                onChange={(e) => updateField('brand_color', e.target.value)}
                disabled={!features.brandColors}
                placeholder="#6C63FF"
                className="w-32 dark-input font-mono"
              />
              <div className="flex gap-2">
                {['#6C63FF', '#2563EB', '#059669', '#DC2626', '#F59E0B', '#8B5CF6'].map((color) => (
                  <button
                    key={color}
                    onClick={() => features.brandColors && updateField('brand_color', color)}
                    className={`w-8 h-8 rounded-lg border-2 transition-all ${
                      form.brand_color === color ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-lg font-bold text-white">Payment Details</h2>
          <p className="text-sm text-gray-500 -mt-2">These details will appear in the footer of your PDF invoices</p>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Payment Information</label>
            <textarea
              value={form.payment_details}
              onChange={(e) => updateField('payment_details', e.target.value)}
              placeholder="Bank: ABC Bank&#10;Account: 1234567890&#10;PayPal: hello@business.com"
              rows={4}
              className="dark-input resize-none"
            />
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full btn-primary py-3.5 text-sm"
        >
          {saving ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Settings
            </>
          )}
        </button>
      </div>
    </div>
  );
}
