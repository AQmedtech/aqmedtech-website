import React from 'react';
import { Icons } from './components/Icons';
import {
  SITE_CONFIG,
  PORTFOLIO_PROJECTS,
  SEED_ADS,
  SEED_ARTICLES,
  SEED_CONTRIBUTORS,
  loadData,
  saveData,
  initializeData,
} from './data/seedData';
import {
  supabase,
  mapPortfolioFromDb,
  mapAdFromDb,
  mapArticleFromDb,
} from './lib/supabase';
import {
  Navbar,
  Hero,
  AboutSection,
  Services,
  Portfolio,
  AdCard,
  MarketplacePage,
  ArticleCard,
  NewsPage,
} from './components/PublicSections';
import { AdminPortal } from './components/AdminPortal';
import { HireModal } from './components/HireModal';
import { InstallAndAlertsBar } from './components/InstallAndAlertsBar';

const App = () => {
  const [currentPage, setCurrentPage] = React.useState('home');
  const [selectedNewsArticle, setSelectedNewsArticle] = React.useState(null);
  const [pendingArticleId, setPendingArticleId] = React.useState(null);
  const [portalType, setPortalType] = React.useState('admin');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [modalType, setModalType] = React.useState('website');

  const [ads, setAds] = React.useState(() => loadData('aqmt_ads', SEED_ADS));
  const [articles, setArticles] = React.useState(() => loadData('aqmt_articles', SEED_ARTICLES));
  const [portfolio, setPortfolio] = React.useState(() => loadData('aqmt_portfolio', PORTFOLIO_PROJECTS));
  const [contributors, setContributors] = React.useState(() => loadData('aqmt_contributors', SEED_CONTRIBUTORS));

  React.useEffect(() => {
    initializeData();
    const fetchLiveSupabaseData = async () => {
      try {
        const [{ data: dbPortfolio }, { data: dbAds }, { data: dbArticles }, { data: dbComments }, { data: dbEngagement }] =
          await Promise.all([
            supabase.from('portfolio').select('*').order('created_at', { ascending: false }),
            supabase.from('ads').select('*').order('created_at', { ascending: false }),
            supabase.from('articles').select('*').order('created_at', { ascending: false }),
            supabase.from('article_comments').select('*').order('created_at', { ascending: true }),
            supabase.from('article_engagement').select('*'),
          ]);

        if (dbPortfolio && dbPortfolio.length > 0) {
          const mappedPort = dbPortfolio.map(mapPortfolioFromDb);
          setPortfolio(mappedPort);
          saveData('aqmt_portfolio', mappedPort);
        }
        if (dbAds && dbAds.length > 0) {
          const mappedAds = dbAds.map(mapAdFromDb);
          setAds(mappedAds);
          saveData('aqmt_ads', mappedAds);
        }
        if (dbArticles && dbArticles.length > 0) {
          const mappedArts = dbArticles.map((a) => mapArticleFromDb(a, dbComments || [], dbEngagement || []));
          setArticles(mappedArts);
          saveData('aqmt_articles', mappedArts);
        }
      } catch (err) {}
    };
    fetchLiveSupabaseData();
  }, []);

  const updateAds = (newAds) => {
    setAds(newAds);
    saveData('aqmt_ads', newAds);
  };
  const updateArticles = (newArts) => {
    setArticles(newArts);
    saveData('aqmt_articles', newArts);
  };
  const updatePortfolio = (newPort) => {
    setPortfolio(newPort);
    saveData('aqmt_portfolio', newPort);
  };
  const updateContributors = (newContribs) => {
    setContributors(newContribs);
    saveData('aqmt_contributors', newContribs);
  };

  const handleUpdateSingleArticle = (updated) => {
    const list = articles.map((a) => (a.id === updated.id ? updated : a));
    updateArticles(list);
  };

  const navigate = (page, mode = 'admin') => {
    setCurrentPage(page);
    if (page === 'admin') {
      setPortalType(mode);
      window.location.hash = mode === 'contributor' ? '#contributor' : '#admin';
    } else if (window.location.hash === '#admin' || window.location.hash === '#contributor') {
      window.location.hash = '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openModal = (type = 'website') => {
    setModalType(type);
    setModalOpen(true);
  };

  React.useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash || '';
      if (hash === '#admin') {
        setPortalType('admin');
        setCurrentPage('admin');
      } else if (hash === '#contributor') {
        setPortalType('contributor');
        setCurrentPage('admin');
      } else if (hash === '#marketplace' || hash.startsWith('#ad-')) {
        setCurrentPage('marketplace');
      } else if (hash.startsWith('#article-')) {
        const idStr = hash.replace('#article-', '').trim();
        if (idStr) {
          setPendingArticleId(idStr);
          setCurrentPage('news');
        }
      } else if (hash === '#news') {
        setCurrentPage('news');
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        navigate('admin', 'admin');
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('hashchange', checkHash);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  React.useEffect(() => {
    if (!pendingArticleId || !articles || articles.length === 0) return;
    const match = articles.find((a) => String(a.id) === String(pendingArticleId));
    if (match) {
      setSelectedNewsArticle(match);
      setCurrentPage('news');
      setPendingArticleId(null);
    }
  }, [pendingArticleId, articles]);

  const { ArrowRight } = Icons;
  const approvedArticles = articles.filter((a) => a.status === 'approved' || !a.status);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      <Navbar currentPage={currentPage} onNavigate={navigate} onOpenModal={openModal} />

      <main className="flex-1 pt-16">
        {currentPage === 'home' && (
          <div>
            <Hero onOpenModal={openModal} onNavigate={navigate} />
            <AboutSection />
            <Services onOpenModal={openModal} />

            {/* Strip 1: Featured Portfolio Projects */}
            <Portfolio projects={portfolio} onOpenModal={openModal} />

            {/* Strip 2: Featured Products & Equipment */}
            <section className="py-16 bg-white border-t border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
                  <div>
                    <span className="text-xs font-bold text-amber-600 tracking-wider uppercase bg-amber-100 px-3 py-1 rounded-full">
                      Marketplace Deals
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">Featured Products &amp; Equipment</h2>
                  </div>
                  <button
                    onClick={() => navigate('marketplace')}
                    className="mt-3 md:mt-0 text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    View Full Marketplace <ArrowRight size={14} />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {ads.slice(0, 3).map((ad) => (
                    <AdCard key={ad.id} ad={ad} />
                  ))}
                </div>
              </div>
            </section>

            {/* Strip 3: Latest Articles (Approved only) */}
            <section className="py-16 bg-slate-50 border-t border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
                  <div>
                    <span className="text-xs font-bold text-teal-700 tracking-wider uppercase bg-teal-100 px-3 py-1 rounded-full">
                      Medical &amp; Tech Insights
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">Latest Doctor &amp; Technical Articles</h2>
                  </div>
                  <button
                    onClick={() => navigate('news')}
                    className="mt-3 md:mt-0 text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    Read All Articles <ArrowRight size={14} />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {approvedArticles.slice(0, 3).map((art) => (
                    <ArticleCard
                      key={art.id}
                      article={art}
                      onClick={(clickedArticle) => {
                        setSelectedNewsArticle(clickedArticle);
                        navigate('news');
                      }}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Why Choose Us */}
            <section className="py-20 text-white" style={{ background: '#0F172A' }}>
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-2xl mx-auto mb-14">
                  <span className="text-xs font-bold text-teal-400 uppercase tracking-widest bg-teal-950 px-3 py-1 rounded-full border border-teal-800">
                    Why AQMedTech
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-black mt-3">Engineered for Precision, Speed &amp; Sales</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { icon: '🏥', title: 'Medical Compliance', desc: 'Secure patient workflows and HIPAA/clinical standards.' },
                    { icon: '⚡', title: 'High-Speed Web', desc: 'Pre-compiled Vite & React architecture for instant mobile loads.' },
                    { icon: '💬', title: 'WhatsApp Funnels', desc: 'Instant conversion triggers to turn traffic into paying clients.' },
                    { icon: '🛡️', title: '24/7 Monitoring', desc: 'Proactive server maintenance, uptime assurance and patches.' },
                  ].map((item, idx) => (
                    <div key={idx} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-400 transition-all">
                      <div className="text-3xl mb-3">{item.icon}</div>
                      <h4 className="font-bold text-base mb-1">{item.title}</h4>
                      <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Call to Action */}
            <section className="py-16 bg-gradient-to-r from-blue-700 via-blue-800 to-slate-900 text-white">
              <div className="max-w-4xl mx-auto px-4 text-center">
                <h2 className="text-3xl sm:text-4xl font-black mb-3">Ready to Build Your Website or Scale Your Business?</h2>
                <p className="text-blue-100 text-sm sm:text-base mb-8 max-w-xl mx-auto">
                  Get a free technical consultation and fixed-price quotation from our lead engineers within 24 hours.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <button
                    onClick={() => openModal('website')}
                    className="px-8 py-4 rounded-xl font-bold text-slate-900 bg-white hover:bg-slate-100 transition-all shadow-xl"
                  >
                    🚀 Request a Website / App
                  </button>
                  <button
                    onClick={() => openModal('advertise')}
                    className="px-8 py-4 rounded-xl font-bold text-white border-2 border-white/40 hover:bg-white/10 transition-all"
                  >
                    📢 Advertise Your Product
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {currentPage === 'marketplace' && <MarketplacePage ads={ads} onOpenModal={openModal} />}

        {currentPage === 'news' && (
          <NewsPage
            articles={articles}
            ads={ads}
            initialArticle={selectedNewsArticle}
            onClearInitialArticle={() => setSelectedNewsArticle(null)}
            onUpdateArticle={handleUpdateSingleArticle}
            onOpenModal={openModal}
          />
        )}

        {currentPage === 'admin' && (
          <AdminPortal
            articles={articles}
            ads={ads}
            portfolio={portfolio}
            contributors={contributors}
            portalType={portalType}
            onUpdateArticles={updateArticles}
            onUpdateAds={updateAds}
            onUpdatePortfolio={updatePortfolio}
            onUpdateContributors={updateContributors}
            onExit={() => navigate('home')}
          />
        )}
      </main>

      <footer className="bg-slate-950 text-slate-400 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 cursor-pointer mb-3" onClick={() => navigate('home')}>
                <img
                  src="./logo.jpg"
                  alt="AQMedTech Innovations Logo"
                  className="w-10 h-10 rounded-xl bg-white p-0.5 object-contain shadow-sm border border-white/20"
                />
                <span className="text-white font-black text-lg">AQMedTech Innovations</span>
              </div>
              <p className="text-slate-400 text-xs sm:text-sm max-w-md leading-relaxed mb-4">
                High-performance websites, custom medical &amp; health software, and high-converting product advertising. Designed for African and global healthcare pioneers.
              </p>
              <p className="text-xs text-slate-500">
                WhatsApp:{' '}
                <a href={`https://wa.me/${SITE_CONFIG.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="text-teal-400 font-semibold">
                  +234 810 644 0538
                </a>{' '}
                · Email: <span className="text-slate-400">aqmedtech1@gmail.com</span>
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Public Directory</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button onClick={() => navigate('home')} className="hover:text-white">
                    Home &amp; Services
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('marketplace')} className="hover:text-white">
                    Marketplace Ads
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('news')} className="hover:text-white">
                    Health &amp; Tech News
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Agency Info</h4>
              <p className="text-xs text-slate-400 leading-relaxed mb-2">📍 Jos, Plateau State, Nigeria &amp; Worldwide Remote</p>
              <button onClick={() => openModal('website')} className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold">
                Hire Us Now
              </button>
              <div className="mt-4 pt-3 border-t border-slate-900">
                <button
                  onClick={() => navigate('admin', 'contributor')}
                  className="text-[11px] text-teal-400/80 hover:text-teal-300 flex items-center gap-1.5 transition-colors font-medium"
                >
                  ✍️ Write for Us / Contributor Studio (Medical, Tech &amp; Business)
                </button>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-900 mt-8 pt-6 flex flex-col sm:flex-row justify-between text-xs text-slate-600">
            <p>© 2026 AQMedTech Innovations. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <HireModal isOpen={modalOpen} onClose={() => setModalOpen(false)} initialType={modalType} />
      <InstallAndAlertsBar />

      <div className="fixed bottom-6 right-6 z-40 group">
        <a
          href={`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=Hello%20AQMedTech!%20I%20visited%20your%20platform%20and%20would%20like%20to%20discuss%20a%20project%20or%20ad%20placement.`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 px-4 py-3 rounded-full text-white font-bold text-xs sm:text-sm shadow-2xl transition-all duration-300 hover:scale-105 hover:shadow-green-500/30"
          style={{ background: 'linear-gradient(135deg, #25D366, #128C7E)' }}
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
          </span>
          <Icons.MessageCircle size={18} />
          <span className="hidden sm:inline">Chat With Us</span>
        </a>
      </div>
    </div>
  );
};

export default App;
