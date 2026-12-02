import React from 'react';
import { Icons } from './Icons';
import { SITE_CONFIG } from '../data/seedData';
import { supabase } from '../lib/supabase';

export const HireModal = ({ isOpen, onClose, initialType }) => {
  const [step, setStep] = React.useState(1);
  const [selectedService, setSelectedService] = React.useState(initialType || 'website');
  const [form, setForm] = React.useState({ name: '', email: '', phone: '', budget: '', details: '' });
  const [success, setSuccess] = React.useState(false);
  const { X, Globe, Activity, Wrench, TrendingUp, CheckCircle, Send, Zap } = Icons;

  React.useEffect(() => {
    if (initialType) {
      setSelectedService(initialType);
      setStep(2);
    } else {
      setStep(1);
      setSelectedService('website');
    }
    setSuccess(false);
    setForm({ name: '', email: '', phone: '', budget: '', details: '' });
  }, [isOpen, initialType]);

  if (!isOpen) return null;

  const services = [
    { id: 'website', label: 'Build a Website', desc: 'Corporate, e-commerce, custom portals', icon: Globe, color: '#2563EB' },
    { id: 'healthapp', label: 'Develop a Health App', desc: 'Telemedicine, clinic & patient platforms', icon: Activity, color: '#0D9488' },
    { id: 'maintenance', label: 'Full-Stack Maintenance', desc: 'Server monitoring, bug fixes, upgrades', icon: Wrench, color: '#7C3AED' },
    { id: 'advertise', label: 'Advertise a Product', desc: 'Promote to daily AQMedTech readers', icon: TrendingUp, color: '#D97706' },
  ];

  const handleSendWA = () => {
    const svc = services.find((s) => s.id === selectedService);
    const msg = encodeURIComponent(
      `Hello AQMedTech! I would like to inquire about: *${svc?.label}*\n\nName: ${form.name}\nPhone: ${form.phone}\nEmail: ${form.email || 'N/A'}\nBudget: ${form.budget || 'To discuss'}\n\nProject Overview:\n${form.details || 'Let us discuss on WhatsApp'}\n\nPlease get in touch.`
    );
    window.open(`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${msg}`, '_blank');
  };

  const handleSubmitDashboard = async (e) => {
    e.preventDefault();
    const lead = { id: Date.now(), service: selectedService, ...form, date: new Date().toISOString() };
    try {
      await supabase.from('leads').insert({
        service: selectedService,
        name: form.name.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim(),
        budget: form.budget || null,
        details: form.details.trim() || null,
      });
    } catch (err) {}
    try {
      const existing = JSON.parse(localStorage.getItem('aqmt_leads') || '[]');
      localStorage.setItem('aqmt_leads', JSON.stringify([...existing, lead]));
    } catch (err) {}
    setSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto relative border border-slate-200">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-xl hover:bg-slate-100 text-slate-500 z-10">
          <X size={20} />
        </button>

        <div className="p-8">
          {success ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4 font-bold">
                <CheckCircle size={36} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2">Inquiry Submitted! 🎉</h3>
              <p className="text-slate-500 text-sm mb-6">Our lead architects will review your project and get in touch within 24 hours.</p>
              <button onClick={onClose} className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm">
                Close Window
              </button>
            </div>
          ) : step === 1 ? (
            <>
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-1 text-blue-600 font-bold text-xs uppercase tracking-wider">
                  <Zap size={14} /> Start a Project or Place an Ad
                </div>
                <h2 className="text-2xl font-black text-slate-900">How can we help you?</h2>
                <p className="text-slate-500 text-xs mt-1">Select the service you are interested in.</p>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {services.map((svc) => {
                  const IconComponent = svc.icon;
                  return (
                    <button
                      key={svc.id}
                      onClick={() => {
                        setSelectedService(svc.id);
                        setStep(2);
                      }}
                      className={`p-4 rounded-2xl border-2 text-left transition-all hover:shadow-md ${
                        selectedService === svc.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style={{ background: svc.color + '20', color: svc.color }}>
                        <IconComponent size={20} />
                      </div>
                      <p className="font-bold text-slate-900 text-xs sm:text-sm">{svc.label}</p>
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{svc.desc}</p>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <button onClick={() => setStep(1)} className="text-slate-400 hover:text-slate-700 text-xs mb-4 flex items-center gap-1 font-semibold">
                ← Change Service
              </button>
              <h3 className="text-xl font-black text-slate-900 mb-1">Tell us about your project</h3>
              <p className="text-xs text-slate-400 mb-5">
                Selected: <span className="font-bold text-blue-600">{services.find((s) => s.id === selectedService)?.label}</span>
              </p>
              <form onSubmit={handleSubmitDashboard} className="space-y-3">
                <div>
                  <input
                    type="text"
                    placeholder="Your Full Name *"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="tel"
                    placeholder="WhatsApp / Phone Number (e.g. +2348012345678) *"
                    required
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border text-sm focus:border-blue-500 focus:outline-none font-mono"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={form.budget}
                    onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border text-sm"
                  >
                    <option value="">Budget: Flexible / Let&apos;s Discuss</option>
                    <option>Under ₦100,000</option>
                    <option>₦100,000 – ₦500,000</option>
                    <option>₦500,000 – ₦2,000,000</option>
                    <option>₦2,000,000+</option>
                  </select>
                  <input
                    type="email"
                    placeholder="Email (Optional)"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Brief details or specifications (Optional)..."
                  value={form.details}
                  onChange={(e) => setForm((p) => ({ ...p, details: e.target.value }))}
                  className="w-full px-4 py-2 rounded-xl border text-sm resize-none focus:border-blue-500 focus:outline-none"
                />
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleSendWA}
                    className="flex-1 py-3 rounded-xl font-bold text-xs sm:text-sm text-white flex items-center justify-center gap-1.5 shadow"
                    style={{ background: '#25D366' }}
                  >
                    <Send size={14} /> Instant Quote on WhatsApp
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow"
                  >
                    Save &amp; Request Callback
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
