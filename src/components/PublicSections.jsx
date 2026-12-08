import React from 'react';
import { Icons } from './Icons';
import { SITE_CONFIG } from '../data/seedData';
import { supabase, getClientToken } from '../lib/supabase';

export const Navbar = ({ currentPage, onNavigate, onOpenModal }) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { Menu, X, Zap } = Icons;

  const navLinks = [
    { id: 'home', label: 'Home & Services' },
    { id: 'marketplace', label: 'Marketplace Ads' },
    { id: 'news', label: 'Health & Tech News' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50" style={{ background: 'rgba(15,23,42,0.96)', backdropFilter: 'blur(12px)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onNavigate('home')}>
            <img
              src="./logo.jpg"
              alt="AQMedTech Innovations Logo"
              className="w-10 h-10 rounded-xl bg-white p-0.5 object-contain shadow-sm border border-white/20"
            />
            <div>
              <span className="text-white font-black text-lg tracking-tight">AQMedTech</span>
              <div className="text-xs font-medium hidden sm:block" style={{ color: '#0D9488' }}>
                Web Dev • Health-Tech • Ads &amp; Insights
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentPage === link.id
                    ? 'text-white bg-white/10 font-semibold border-b-2 border-teal-400'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=Hello%20AQMedTech!%20I%20would%20like%20to%20discuss%20a%20project%20or%20inquire%20about%20your%20services.`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white transition-all hover:opacity-90 shadow-lg"
              style={{ background: '#25D366' }}
            >
              <Icons.MessageCircle size={15} />
              <span>WhatsApp</span>
            </a>

            <button
              onClick={() => onOpenModal('website')}
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 hover:scale-105 shadow-lg"
              style={{ background: 'linear-gradient(135deg,#2563EB,#1D4ED8)' }}
            >
              <Zap size={14} />
              <span>Hire Us</span>
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 px-4 pb-4 pt-2 shadow-2xl" style={{ background: 'rgba(11,19,43,0.98)' }}>
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => {
                onNavigate(link.id);
                setMobileOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium my-1 transition-all ${
                currentPage === link.id
                  ? 'text-white bg-blue-600/30 text-teal-300 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {link.label}
            </button>
          ))}
          <a
            href={`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=Hello%20AQMedTech!%20I%20would%20like%20to%20discuss%20a%20project%20or%20inquire%20about%20your%20services.`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full mt-2 px-4 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 shadow"
            style={{ background: '#25D366' }}
          >
            <Icons.MessageCircle size={16} /> Chat Directly on WhatsApp
          </a>
          <button
            onClick={() => {
              onOpenModal('website');
              setMobileOpen(false);
            }}
            className="w-full mt-2 px-4 py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg,#2563EB,#1D4ED8)' }}
          >
            <Zap size={14} /> Hire Us / Advertise
          </button>
        </div>
      )}
    </nav>
  );
};

export const Hero = ({ onOpenModal }) => {
  return (
    <section className="relative min-h-[90vh] flex flex-col items-center justify-center overflow-hidden pt-12 pb-20 text-white" style={{ background: '#0F172A' }}>
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(37,99,235,0.22) 0%, rgba(13,148,136,0.12) 50%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center gap-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide border border-blue-500/30 bg-blue-500/10 text-blue-300">
          <span className="w-2 h-2 rounded-full bg-teal-400 inline-block animate-ping" />
          Medic-Led Health-Tech Studio • Jos, Nigeria &amp; Worldwide
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-tight tracking-tight max-w-4xl">
          We Build{' '}
          <span
            style={{
              background: 'linear-gradient(90deg,#60A5FA,#2DD4BF)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Fast Websites, Clinic &amp; Health Apps
          </span>{' '}
          &amp; Digital Growth Platforms.
        </h1>

        <p className="text-slate-300 text-base sm:text-lg md:text-xl max-w-2xl leading-relaxed">
          Combining real medical insight with modern full-stack engineering—helping clinics, pharmacies, medical labs, and ambitious businesses launch reliable websites, Micro EMRs, health apps, and high-converting product ads.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
          <button
            onClick={() => onOpenModal('website')}
            className="px-8 py-4 rounded-2xl font-bold text-white text-base shadow-xl hover:scale-105 transition-all"
            style={{ background: 'linear-gradient(135deg,#2563EB,#1D4ED8)' }}
          >
            🚀 Request a Website / App
          </button>
          <button
            onClick={() => onOpenModal('advertise')}
            className="px-8 py-4 rounded-2xl font-bold text-teal-300 text-base border-2 border-teal-500/40 hover:bg-teal-500/10 transition-all"
          >
            📢 Advertise Your Product
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
          {['Full-Stack Web & Mobile', 'Health-Tech Specialists', '24/7 App Maintenance', 'High-Traffic Ad Network'].map((stat, i) => (
            <span key={i} className="px-4 py-2 rounded-full text-xs sm:text-sm text-slate-200 font-medium border border-white/10 bg-white/5 backdrop-blur-sm">
              ✅ {stat}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export const AboutSection = () => {
  return (
    <section className="bg-slate-50 py-16 sm:py-20 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight">
              ABOUT US
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              <strong>AQMedTech Innovations</strong> is founded and led by an <strong>MBBS Medical Scholar &amp; Full-Stack Software Engineer</strong> based in{' '}
              <strong>Jos, Plateau State, Nigeria</strong>, serving healthcare organizations and ambitious businesses nationwide and worldwide.
            </p>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Combining firsthand clinical training with modern web and application development allows us to understand healthcare systems from the inside out—from patient booking and{' '}
              <strong>Micro EMR</strong> workflows to <strong>pharmacy</strong> and <strong>medical laboratory</strong> operations. That dual background helps us turn your ideas into fast, intuitive, and dependable digital platforms with clarity and precision.
            </p>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              That same medical foundation also guides our <strong>Health &amp; Tech News Hub</strong> and <strong>Marketplace</strong>, giving readers, students, and buyers a platform they can trust for reliable information and quality healthcare solutions.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xl">
              <div className="flex items-center gap-4 pb-5 mb-5 border-b border-slate-100">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-md flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#2563EB,#0D9488)' }}
                >
                  AQ
                </div>
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 mb-1">
                    🩺 Medicine × Technology
                  </span>
                  <h3 className="font-black text-slate-900 text-base leading-tight">Founder &amp; Lead Health-Tech Architect</h3>
                  <p className="text-xs text-slate-500 mt-0.5">MBBS Medical Scholar · Full-Stack Web &amp; Health App Developer</p>
                </div>
              </div>

              <ul className="space-y-3.5 text-xs sm:text-sm text-slate-600 mb-6">
                <li className="flex items-start gap-2.5">
                  <span className="text-base leading-none mt-0.5">🏥</span>
                  <span>
                    <strong className="text-slate-900">Clinical Workflow Fluency:</strong> Clinic websites, Micro EMRs, pharmacy &amp; MedLab platforms designed around how healthcare teams actually operate.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-base leading-none mt-0.5">📱</span>
                  <span>
                    <strong className="text-slate-900">Purpose-Built Health Apps:</strong> Engineered for speed, clarity, and real-world patient and clinician usability.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-base leading-none mt-0.5">✅</span>
                  <span>
                    <strong className="text-slate-900">Trusted Health-Tech Ecosystem:</strong> Articles and marketplace solutions curated with genuine medical perspective.
                  </span>
                </li>
              </ul>

              <a
                href={`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=Hello%20AQMedTech!%20I%20would%20like%20to%20discuss%20a%20website%20or%20health-tech%20project.`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl font-bold text-xs sm:text-sm text-white flex items-center justify-center gap-2 shadow hover:opacity-95 transition-all"
                style={{ background: '#25D366' }}
              >
                <Icons.MessageCircle size={16} />
                <span>Discuss Your Project on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const Services = ({ onOpenModal }) => {
  const { Monitor, Activity, Code2, TrendingUp } = Icons;
  const services = [
    {
      icon: Monitor,
      color: '#2563EB',
      title: 'Custom Website Development',
      desc: 'Corporate sites, e-commerce stores, landing pages & portals tailored to your brand identity and conversion goals.',
      type: 'website',
    },
    {
      icon: Activity,
      color: '#0D9488',
      title: 'Health Application Development',
      desc: 'Telemedicine platforms, clinic management systems, pharmacy apps, medical education tools & patient portals.',
      type: 'healthapp',
    },
    {
      icon: Code2,
      color: '#7C3AED',
      title: 'Full-Stack Engineering & Maintenance',
      desc: 'Complete web applications, API architecture, database design, security hardening & 24/7 server maintenance.',
      type: 'maintenance',
    },
    {
      icon: TrendingUp,
      color: '#D97706',
      title: 'Product & Business Advertising',
      desc: 'Promote your products & brand to thousands of AQMedTech daily visitors with premium sponsored placements.',
      type: 'advertise',
    },
  ];

  return (
    <section className="bg-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <span className="text-xs font-bold tracking-widest uppercase mb-3 px-3 py-1 rounded-full text-teal-700 bg-teal-50 border border-teal-200">
            OUR CORE SERVICES
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">Transform Your Digital Vision</h2>
          <p className="text-slate-500 text-base mt-2 max-w-xl mx-auto">
            End-to-end digital solutions for healthcare innovators and businesses ready to grow.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((svc, i) => {
            const IconComponent = svc.icon;
            return (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-xl hover:border-blue-400 transition-all flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white mb-5" style={{ background: svc.color }}>
                    <IconComponent size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{svc.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{svc.desc}</p>
                </div>
                <button
                  onClick={() => onOpenModal(svc.type)}
                  className="mt-6 text-sm font-semibold text-blue-600 hover:text-blue-800 text-left transition-colors flex items-center gap-1"
                >
                  Book This Service →
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const Portfolio = ({ projects, onOpenModal }) => {
  return (
    <section className="bg-slate-50 py-20 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <span className="text-xs font-bold tracking-widest uppercase mb-3 px-3 py-1 rounded-full text-blue-700 bg-blue-50 border border-blue-200">
            PROVEN RESULTS
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">Featured Portfolio Projects</h2>
          <p className="text-slate-500 text-base mt-2 max-w-xl mx-auto">
            Production-grade applications and live platforms built for healthcare and commercial clients.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {(projects || []).map((project) => (
            <div key={project.id} className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all border border-slate-200 flex flex-col">
              <div className="relative h-56 w-full bg-slate-900 overflow-hidden group">
                <img
                  src={project.imageUrl || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600'}
                  alt={project.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                  {project.category}
                </div>
                {project.liveUrl && project.liveUrl !== '#' && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute top-3 right-3 bg-slate-900/85 backdrop-blur hover:bg-blue-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow flex items-center gap-1 transition-colors"
                  >
                    <span>Live Site</span>
                    <span>↗</span>
                  </a>
                )}
              </div>
              <div className="p-6 flex flex-col flex-1 justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900 mb-1">{project.title}</h3>
                  <p className="text-xs text-blue-600 font-semibold mb-3">{project.subtitle}</p>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">{project.description}</p>
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {(project.techStack || []).map((tech, idx) => (
                      <span key={idx} className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-md font-medium">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
                  {project.liveUrl && project.liveUrl !== '#' && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow transition-all group"
                    >
                      <span>🌐 Live Preview</span>
                      <span className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">↗</span>
                    </a>
                  )}
                  <button
                    onClick={() => onOpenModal('website')}
                    className={`py-2.5 px-3 rounded-xl border border-blue-600 text-blue-600 font-bold text-xs sm:text-sm hover:bg-blue-50 transition-colors text-center ${
                      project.liveUrl && project.liveUrl !== '#' ? 'flex-1' : 'w-full bg-blue-600 !text-white hover:!bg-blue-700'
                    }`}
                  >
                    Request a Similar App →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const AdCard = ({ ad }) => {
  const { MessageCircle } = Icons;
  const handleWA = () => {
    const msg = encodeURIComponent(`Hi! I saw "${ad.title}" on AQMedTech (priced at ${ad.price}) and I'm interested. Please share more details.`);
    window.open(`https://wa.me/${ad.sellerWhatsapp}?text=${msg}`, '_blank');
  };

  return (
    <div className="relative bg-white rounded-2xl shadow-md hover:shadow-xl transition-all border border-slate-200 overflow-hidden flex flex-col justify-between">
      <div>
        <div className="relative h-48 bg-slate-100 overflow-hidden">
          <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full text-xs font-bold text-white bg-amber-600 shadow">
            Sponsored
          </span>
          <img src={ad.imageUrl} alt={ad.title} loading="lazy" className="w-full h-full object-cover" />
        </div>
        <div className="p-5">
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <span className="text-blue-700 font-black text-xl">{ad.price}</span>
            {ad.priceUSD && <span className="text-slate-400 text-xs font-semibold">({ad.priceUSD})</span>}
          </div>
          <h3 className="font-bold text-slate-900 text-base leading-tight mb-2 line-clamp-1">{ad.title}</h3>
          <p className="text-slate-500 text-xs leading-relaxed mb-3 line-clamp-2">{ad.description}</p>

          {(ad.location || ad.duration) && (
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 pt-2.5 border-t border-slate-100">
              {ad.location ? (
                <div className="flex items-center gap-1.5">
                  <span>📍</span>
                  <span className="font-medium text-slate-600">{ad.location}</span>
                </div>
              ) : (
                <span />
              )}
              {ad.duration && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  ⏱️ {ad.duration}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="p-5 pt-0 flex flex-col gap-2">
        {ad.productUrl && ad.productUrl !== '#' && (
          <a
            href={ad.productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 rounded-xl font-bold text-sm text-white bg-slate-900 hover:bg-blue-600 flex items-center justify-center gap-1.5 transition-all shadow"
          >
            <span>🔗 View Product Link</span>
            <span className="text-xs">↗</span>
          </a>
        )}
        <button
          onClick={handleWA}
          className="w-full py-2.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 hover:opacity-95 transition-all shadow"
          style={{ background: '#25D366' }}
        >
          <MessageCircle size={16} />
          Buy / Inquire via WhatsApp
        </button>
      </div>
    </div>
  );
};

export const MiniAdCard = ({ ad }) => {
  if (!ad) return null;
  const { MessageCircle } = Icons;
  const handleWA = () => {
    const msg = encodeURIComponent(`Hi! I saw "${ad.title}" on AQMedTech and I'm interested.`);
    window.open(`https://wa.me/${ad.sellerWhatsapp}?text=${msg}`, '_blank');
  };

  return (
    <div className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-slate-200 p-3 hover:shadow-md transition-all">
      <div className="relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-slate-100">
        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold text-white bg-amber-600">AD</span>
        <img src={ad.imageUrl} alt={ad.title} loading="lazy" className="w-full h-full object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-amber-600 font-bold uppercase tracking-wider">Featured Marketplace Item</p>
        <h4 className="font-bold text-slate-900 text-sm truncate">{ad.title}</h4>
        <p className="text-blue-700 font-black text-sm">{ad.price}</p>
      </div>
      <button
        onClick={handleWA}
        className="flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1 shadow"
        style={{ background: '#25D366' }}
      >
        <MessageCircle size={14} /> Buy
      </button>
    </div>
  );
};

export const MarketplacePage = ({ ads, onOpenModal }) => {
  const [activeCategory, setActiveCategory] = React.useState('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  const { Search } = Icons;
  const categories = ['All', 'Medical Equipment', 'Health & Wellness', 'Tech & Office Gadgets', 'Software & Digital Services'];

  const filteredAds = ads.filter((ad) => {
    const matchesCategory = activeCategory === 'All' || ad.category === activeCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      ad.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ad.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ad.sellerName && ad.sellerName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="py-12 px-4 text-white text-center" style={{ background: '#0F172A' }}>
        <div className="max-w-4xl mx-auto">
          <span className="text-xs font-bold text-amber-400 tracking-wider uppercase bg-amber-950 px-3 py-1 rounded-full border border-amber-800">
            AQMedTech Verified Marketplace
          </span>
          <h1 className="text-3xl sm:text-4xl font-black mt-3 mb-2">🛍️ Featured Products &amp; Business Ads</h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto mb-6">
            Discover medical devices, gadgets, and verified services. Click any item to chat directly with the seller on WhatsApp.
          </p>

          <div className="max-w-lg mx-auto relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search products, equipment, sellers (e.g. BP Monitor, Stethoscope)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white/10 backdrop-blur-md text-white placeholder-slate-400 border border-white/20 focus:border-amber-400 focus:bg-white/20 focus:outline-none text-sm transition-all shadow-lg"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-300 hover:text-white bg-white/10 px-2 py-0.5 rounded-full"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="sticky top-16 z-30 bg-white border-b border-slate-200 shadow-sm px-4 py-3">
        <div className="max-w-7xl mx-auto flex gap-2 overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeCategory === cat ? 'bg-blue-600 text-white shadow' : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {filteredAds.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 max-w-xl mx-auto shadow-sm mb-10">
            <div className="text-4xl mb-3">🔍</div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">No products found</h3>
            <p className="text-xs text-slate-500 mb-4">
              No marketplace items match &ldquo;{searchQuery}&rdquo; in {activeCategory}.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold hover:bg-blue-100"
            >
              Reset Filter &amp; Search
            </button>
          </div>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAds.map((ad) => (
            <AdCard key={ad.id} ad={ad} />
          ))}

          <div className="rounded-2xl border-2 border-dashed border-blue-400 bg-gradient-to-br from-blue-50 to-teal-50 flex flex-col items-center justify-center p-8 text-center min-h-[340px]">
            <div className="text-4xl mb-3">🚀</div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Advertise Your Product Here</h3>
            <p className="text-slate-600 text-sm mb-5 leading-relaxed">
              Reach thousands of daily health practitioners, tech enthusiasts &amp; buyers. <br />
              <strong className="text-blue-700">Slots start from ₦10,000 / week.</strong>
            </p>
            <button
              onClick={() => onOpenModal('advertise')}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-colors shadow-lg"
            >
              Place Your Ad Now →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ArticleCard = ({ article, onClick }) => {
  const { Clock, MessageSquare } = Icons;
  const initials = article.authorName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
  const getAuthorBg = (role) => {
    if (role === 'verified-doctor') return '#0D9488';
    if (role === 'nurse-contributor') return '#059669';
    if (role === 'pharmacist-contributor') return '#0891B2';
    if (role === 'medlab-contributor') return '#4F46E5';
    if (role === 'medical-scholar') return '#7C3AED';
    if (role === 'business-strategist') return '#D97706';
    return '#2563EB';
  };
  const authorBg = getAuthorBg(article.authorRole);

  return (
    <div
      onClick={() => onClick(article)}
      className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all overflow-hidden cursor-pointer flex flex-col justify-between"
    >
      <div>
        <div className="relative h-48 bg-slate-100 overflow-hidden">
          <img
            src={article.coverImage}
            alt={article.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-xs font-bold text-white bg-slate-900/80 backdrop-blur">
            {article.category}
          </span>
        </div>
        <div className="p-5">
          <h3 className="font-bold text-slate-900 text-lg leading-snug mb-3 group-hover:text-blue-700 transition-colors line-clamp-2">
            {article.title}
          </h3>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: authorBg }}>
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">{article.authorName}</p>
              <p className="text-[11px] text-slate-400 truncate">{article.authorCredential}</p>
            </div>
            {article.authorRole === 'verified-doctor' ? (
              <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                🩺 Doctor
              </span>
            ) : article.authorRole === 'nurse-contributor' ? (
              <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                🏥 Nurse
              </span>
            ) : article.authorRole === 'pharmacist-contributor' ? (
              <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                💊 Pharmacist
              </span>
            ) : article.authorRole === 'medlab-contributor' ? (
              <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                🔬 MedLab
              </span>
            ) : article.authorRole === 'medical-scholar' ? (
              <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                🎓 Med Scholar
              </span>
            ) : article.authorRole === 'business-strategist' ? (
              <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                📈 Business
              </span>
            ) : (
              <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                💻 Tech
              </span>
            )}
          </div>
          <p className="text-slate-500 text-xs leading-relaxed line-clamp-3 mb-4">{(article.content || '').substring(0, 160)}...</p>
        </div>
      </div>
      <div className="p-5 pt-0 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 flex-wrap gap-2">
        <span className="flex items-center gap-1">
          <Clock size={12} /> {article.readTime}
        </span>
        <span className="flex items-center gap-1 text-slate-500 font-medium">👁️ {article.views || 0}</span>
        <span className="flex items-center gap-1 text-rose-500 font-medium">❤️ {article.likes || 0}</span>
        <span className="flex items-center gap-1">
          <MessageSquare size={12} /> {(article.comments || []).length}
        </span>
      </div>
    </div>
  );
};

export const ArticleReader = ({ article, ads, onBack, onUpdateArticle, onOpenModal }) => {
  const [comments, setComments] = React.useState(article.comments || []);
  const [newComment, setNewComment] = React.useState({ name: '', text: '' });
  const [submitted, setSubmitted] = React.useState(false);
  const { Share2, ChevronLeft, MessageSquare, CheckCircle } = Icons;

  const [liked, setLiked] = React.useState(() => {
    try {
      return localStorage.getItem(`aqmt_liked_${article.id}`) === 'true';
    } catch (e) {
      return false;
    }
  });
  const [likesCount, setLikesCount] = React.useState(article.likes || 0);

  React.useEffect(() => {
    try {
      const sessionKey = `aqmt_viewed_${article.id}`;
      if (!sessionStorage.getItem(sessionKey)) {
        sessionStorage.setItem(sessionKey, 'true');
        const nextViews = (article.views || 0) + 1;
        if (onUpdateArticle) {
          onUpdateArticle({ ...article, views: nextViews });
        }
        const token = getClientToken();
        supabase.from('article_engagement').upsert(
          { article_id: article.id, client_token: token, kind: 'view' },
          { onConflict: 'article_id,client_token,kind' }
        );
      }
    } catch (e) {}
  }, [article.id]);

  const handleToggleLike = async () => {
    const nextLiked = !liked;
    const nextCount = nextLiked ? likesCount + 1 : Math.max(0, likesCount - 1);
    setLiked(nextLiked);
    setLikesCount(nextCount);
    try {
      localStorage.setItem(`aqmt_liked_${article.id}`, nextLiked ? 'true' : 'false');
    } catch (e) {}
    if (onUpdateArticle) {
      onUpdateArticle({ ...article, likes: nextCount });
    }
    try {
      const token = getClientToken();
      if (nextLiked) {
        await supabase.from('article_engagement').upsert(
          { article_id: article.id, client_token: token, kind: 'like' },
          { onConflict: 'article_id,client_token,kind' }
        );
      } else {
        await supabase
          .from('article_engagement')
          .delete()
          .eq('article_id', article.id)
          .eq('client_token', token)
          .eq('kind', 'like');
      }
    } catch (e) {}
  };

  const [copiedLink, setCopiedLink] = React.useState(false);
  const articleUrl = `${window.location.origin}/#article-${article.id}`;
  const shareMsg = encodeURIComponent(`📰 "${article.title}"\n\nRead the full article on AQMedTech:\n${articleUrl}`);
  const handleShare = () => window.open(`https://wa.me/?text=${shareMsg}`, '_blank');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (e) {
      window.prompt('Copy this article link:', articleUrl);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.name.trim() || !newComment.text.trim()) return;
    const comment = {
      id: Date.now(),
      name: newComment.name.trim(),
      text: newComment.text.trim(),
      date: 'Just now',
      authorReply: null,
    };
    const updated = [...comments, comment];
    setComments(updated);
    if (onUpdateArticle) onUpdateArticle({ ...article, comments: updated });
    try {
      await supabase.from('article_comments').insert({
        article_id: article.id,
        name: comment.name,
        text: comment.text,
      });
    } catch (err) {}
    setNewComment({ name: '', text: '' });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const paragraphs = (article.content || '').split('\n\n').filter((p) => p.trim());
  const featuredAd = ads && ads[0];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30 px-4 py-3 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-1 text-slate-600 hover:text-blue-600 font-semibold text-sm">
            <ChevronLeft size={16} /> Back to News Feed
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleLike}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shadow ${
                liked ? 'bg-rose-50 text-rose-600 border border-rose-200 shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:border-rose-300 hover:text-rose-600'
              }`}
              title={liked ? 'Unlike article' : 'Like this article'}
            >
              <span>{liked ? '❤️' : '🤍'}</span>
              <span>
                {likesCount} <span className="hidden sm:inline">{likesCount === 1 ? 'Like' : 'Likes'}</span>
              </span>
            </button>
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-all shadow-sm"
              title="Copy direct link to this article"
            >
              <span>{copiedLink ? '✅' : '🔗'}</span>
              <span className="hidden sm:inline">{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
            </button>
            <button onClick={handleShare} className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white shadow" style={{ background: '#25D366' }}>
              <Share2 size={14} /> <span className="hidden sm:inline">Share on WhatsApp</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 pt-8">
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">{article.category}</span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight mt-3 mb-4">{article.title}</h1>
        <div className="flex items-center gap-3 pb-6 border-b border-slate-200">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-black text-base"
            style={{
              background:
                article.authorRole === 'verified-doctor'
                  ? '#0D9488'
                  : article.authorRole === 'nurse-contributor'
                  ? '#059669'
                  : article.authorRole === 'pharmacist-contributor'
                  ? '#0891B2'
                  : article.authorRole === 'medlab-contributor'
                  ? '#4F46E5'
                  : article.authorRole === 'medical-scholar'
                  ? '#7C3AED'
                  : article.authorRole === 'business-strategist'
                  ? '#D97706'
                  : '#2563EB',
            }}
          >
            {article.authorName.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm sm:text-base">{article.authorName}</p>
            <p className="text-xs text-slate-500">{article.authorCredential}</p>
            <div className="flex items-center flex-wrap gap-2 mt-1 text-xs text-slate-500">
              {article.authorRole === 'verified-doctor' ? (
                <span className="font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">🩺 Verified Doctor</span>
              ) : article.authorRole === 'nurse-contributor' ? (
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">🏥 Registered Nurse / Midwife</span>
              ) : article.authorRole === 'pharmacist-contributor' ? (
                <span className="font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded border border-cyan-200">💊 Clinical Pharmacist</span>
              ) : article.authorRole === 'medlab-contributor' ? (
                <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">🔬 Medical Laboratory Scientist</span>
              ) : article.authorRole === 'medical-scholar' ? (
                <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">🎓 Medical Scholar / Student</span>
              ) : article.authorRole === 'business-strategist' ? (
                <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">📈 Business Strategist</span>
              ) : (
                <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">💻 Tech Contributor</span>
              )}
              <span>
                · {article.date} · {article.readTime} read
              </span>
              <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">👁️ {article.views || 0} views</span>
              <span className="font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">❤️ {likesCount} likes</span>
            </div>
          </div>
        </div>

        <div className="my-6 rounded-2xl overflow-hidden shadow-lg h-72 sm:h-96 bg-slate-900">
          <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover" />
        </div>

        <div className="my-6 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-900 flex items-start gap-3">
          <span className="text-xl flex-shrink-0">⚖️</span>
          <div className="text-xs leading-relaxed">
            <strong className="font-bold text-amber-950 block mb-0.5">AQMedTech Editorial &amp; Medical Disclaimer:</strong>
            The insights and recommendations presented here are solely for informational, preventive, and educational awareness. They do not constitute a clinical diagnosis, surgical advisory, or medical prescription. Always consult a verified healthcare professional for personal medical conditions.
          </div>
        </div>

        {article.authorRole === 'medical-scholar' && (
          <div className="my-4 p-4 rounded-2xl bg-purple-50/80 border border-purple-200 text-purple-900 flex items-start gap-3">
            <span className="text-xl flex-shrink-0">🎓</span>
            <div className="text-xs leading-relaxed">
              <strong className="font-bold text-purple-950 block mb-0.5">Clinical Scholar Publication:</strong>
              This article is authored by an advanced medical/healthcare scholar ({article.authorCredential || 'Clinical Student'}) and reviewed for clinical accuracy by the AQMedTech Editorial Board.
            </div>
          </div>
        )}

        <div className="prose max-w-none text-slate-700 leading-relaxed text-base sm:text-lg space-y-5">
          {paragraphs.map((p, idx) => (
            <React.Fragment key={idx}>
              <p>{p}</p>
              {idx === 1 && (
                <div className="my-8 space-y-4 not-prose">
                  {featuredAd && <MiniAdCard ad={featuredAd} />}
                  <div className="p-6 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl" style={{ background: 'linear-gradient(135deg,#0F172A,#1e3a5f)' }}>
                    <div>
                      <h4 className="font-black text-lg">Need a Custom Website or Health App?</h4>
                      <p className="text-slate-300 text-xs sm:text-sm">AQMedTech Innovations builds medical-grade digital platforms &amp; e-commerce suites.</p>
                    </div>
                    <button onClick={() => onOpenModal('website')} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap shadow">
                      Hire Agency →
                    </button>
                  </div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="my-8 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-lg flex-shrink-0"
              style={{
                background:
                  article.authorRole === 'verified-doctor'
                    ? '#0D9488'
                    : article.authorRole === 'nurse-contributor'
                    ? '#059669'
                    : article.authorRole === 'pharmacist-contributor'
                    ? '#0891B2'
                    : article.authorRole === 'medlab-contributor'
                    ? '#4F46E5'
                    : article.authorRole === 'medical-scholar'
                    ? '#7C3AED'
                    : article.authorRole === 'business-strategist'
                    ? '#D97706'
                    : '#2563EB',
              }}
            >
              {article.authorName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-bold text-slate-900 text-base">{article.authorName}</h4>
                {article.authorRole === 'verified-doctor' ? (
                  <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">🩺 Doctor</span>
                ) : article.authorRole === 'nurse-contributor' ? (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">🏥 Nurse</span>
                ) : article.authorRole === 'pharmacist-contributor' ? (
                  <span className="text-[10px] font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded border border-cyan-200">💊 Pharmacist</span>
                ) : article.authorRole === 'medlab-contributor' ? (
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">🔬 MedLab</span>
                ) : article.authorRole === 'medical-scholar' ? (
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">🎓 Med Scholar</span>
                ) : article.authorRole === 'business-strategist' ? (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">📈 Business</span>
                ) : (
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">💻 Tech Lead</span>
                )}
              </div>
              <p className="text-xs font-semibold text-slate-500 mb-2">{article.authorCredential}</p>
              <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                {article.authorBio || 'Specialist contributor publishing clinical research and digital technology insights on the AQMedTech platform.'}
              </p>
            </div>
          </div>
          <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
            <button onClick={handleShare} className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow" style={{ background: '#25D366' }}>
              <Share2 size={13} /> Share Story
            </button>
          </div>
        </div>

        <div className="my-8 p-6 rounded-2xl bg-gradient-to-r from-rose-50 via-white to-teal-50 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-900 text-sm sm:text-base mb-1">Found this insight helpful?</h4>
            <p className="text-xs text-slate-500">Show appreciation to {article.authorName} or share this publication with your professional network.</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={handleToggleLike}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow ${
                liked ? 'bg-rose-600 text-white shadow-rose-200' : 'bg-white text-rose-600 border border-rose-300 hover:bg-rose-50'
              }`}
            >
              <span>{liked ? '❤️' : '🤍'}</span>
              <span>
                {liked ? 'Liked!' : 'Like Article'} ({likesCount})
              </span>
            </button>
            <button
              onClick={handleCopyLink}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 hover:bg-slate-800 text-white shadow flex items-center justify-center gap-1.5"
            >
              <span>{copiedLink ? '✅ Copied!' : '🔗 Copy Link'}</span>
            </button>
            <button onClick={handleShare} className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow flex items-center justify-center gap-1.5" style={{ background: '#25D366' }}>
              <Share2 size={14} /> WhatsApp
            </button>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200">
          <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-2">
            <MessageSquare size={22} className="text-blue-600" />
            Reader Questions &amp; Discussion ({comments.length})
          </h3>

          <div className="space-y-4 mb-8">
            {comments.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-bold text-slate-900 text-sm">{c.name}</p>
                  <span className="text-[10px] text-slate-400">{c.date}</span>
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">{c.text}</p>
                {c.authorReply && (
                  <div className="mt-3 p-3 rounded-xl bg-teal-50 border-l-4 border-teal-600">
                    <p className="text-xs font-bold text-teal-800 mb-1">✅ Verified Author / Doctor Response:</p>
                    <p className="text-slate-700 text-xs leading-relaxed">{c.authorReply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <h4 className="font-bold text-slate-900 text-base mb-3">Ask a Question or Leave a Comment</h4>
            {submitted && (
              <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs font-bold rounded-xl flex items-center gap-2">
                <CheckCircle size={16} /> Your comment has been posted!
              </div>
            )}
            <form onSubmit={handleComment} className="space-y-3">
              <input
                type="text"
                placeholder="Your Full Name *"
                required
                value={newComment.name}
                onChange={(e) => setNewComment((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-sm"
              />
              <textarea
                rows={3}
                placeholder="Write your question for the doctor or tech contributor... *"
                required
                value={newComment.text}
                onChange={(e) => setNewComment((prev) => ({ ...prev, text: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-sm resize-none"
              />
              <button type="submit" className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow">
                Submit Comment →
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export const NewsPage = ({ articles, ads, initialArticle = null, onClearInitialArticle, onUpdateArticle, onOpenModal }) => {
  const [selectedArticle, setSelectedArticle] = React.useState(initialArticle);
  const [activeCategory, setActiveCategory] = React.useState('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  const { Search } = Icons;
  const categories = ['All', 'Health & Medicine', 'Tech & Innovation', 'Business Growth'];

  React.useEffect(() => {
    if (initialArticle) {
      setSelectedArticle(initialArticle);
    }
  }, [initialArticle]);

  React.useEffect(() => {
    if (selectedArticle?.id) {
      const targetHash = `#article-${selectedArticle.id}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    }
  }, [selectedArticle]);

  const publicArticles = articles.filter((a) => a.status === 'approved' || !a.status);

  const filtered = publicArticles.filter((article) => {
    const matchesCategory = activeCategory === 'All' || article.category === activeCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.authorCredential.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (article.content && article.content.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  if (selectedArticle) {
    return (
      <ArticleReader
        article={selectedArticle}
        ads={ads}
        onBack={() => {
          setSelectedArticle(null);
          if (onClearInitialArticle) onClearInitialArticle();
          window.history.replaceState(null, '', '#news');
        }}
        onUpdateArticle={(updated) => {
          onUpdateArticle(updated);
          setSelectedArticle(updated);
        }}
        onOpenModal={onOpenModal}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="py-12 px-4 text-white text-center" style={{ background: '#0F172A' }}>
        <div className="max-w-4xl mx-auto">
          <span className="text-xs font-bold text-teal-400 tracking-wider uppercase bg-teal-950 px-3 py-1 rounded-full border border-teal-800">
            Medical &amp; Tech Publications
          </span>
          <h1 className="text-3xl sm:text-4xl font-black mt-3 mb-2">Health &amp; Tech News Hub</h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto mb-6">
            Read clinical analyses, digital health trends, and SME growth strategies written by verified physicians and engineers.
          </p>

          <div className="max-w-lg mx-auto relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search articles, topics or doctors (e.g. Hypertension, AI)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white/10 backdrop-blur-md text-white placeholder-slate-400 border border-white/20 focus:border-teal-400 focus:bg-white/20 focus:outline-none text-sm transition-all shadow-lg"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-300 hover:text-white bg-white/10 px-2 py-0.5 rounded-full"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="sticky top-16 z-30 bg-white border-b border-slate-200 shadow-sm px-4 py-3">
        <div className="max-w-7xl mx-auto flex gap-2 overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeCategory === cat ? 'bg-blue-600 text-white shadow' : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 max-w-xl mx-auto shadow-sm mb-10">
            <div className="text-4xl mb-3">📰</div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">No articles found</h3>
            <p className="text-xs text-slate-500 mb-4">
              No published insights match &ldquo;{searchQuery}&rdquo; in {activeCategory}.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold hover:bg-blue-100"
            >
              Reset Filter &amp; Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((art) => (
              <ArticleCard key={art.id} article={art} onClick={setSelectedArticle} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
