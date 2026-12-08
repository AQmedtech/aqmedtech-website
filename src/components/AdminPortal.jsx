import React from 'react';
import {
  supabase,
  uploadMediaImage,
  mapPortfolioFromDb,
  mapAdFromDb,
  mapArticleFromDb,
  mapContributorFromDb,
} from '../lib/supabase';
import { sendAdminPushNotification } from '../lib/pwaPush';

export const AdminPortal = ({
  articles,
  ads,
  portfolio,
  contributors = [],
  portalType,
  onUpdateArticles,
  onUpdateAds,
  onUpdatePortfolio,
  onUpdateContributors,
  onExit,
}) => {
  const [role, setRole] = React.useState(null);
  const [activeTab, setActiveTab] = React.useState('write');
  const [email, setEmail] = React.useState('');
  const [passcode, setPasscode] = React.useState('');
  const [authLoading, setAuthLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const [contributorSubTab, setContributorSubTab] = React.useState('login');
  const [regForm, setRegForm] = React.useState({
    name: '',
    email: '',
    password: '',
    pillar: 'medical',
    credentials: '',
    licenseOrLink: '',
    bio: '',
  });
  const [regSuccess, setRegSuccess] = React.useState(false);

  const emptyArticleForm = {
    title: '',
    category: 'Health & Medicine',
    authorName: '',
    authorCredential: '',
    authorRole: 'verified-doctor',
    authorBio: '',
    coverImage: '',
    content: '',
  };
  const [articleForm, setArticleForm] = React.useState(emptyArticleForm);
  const [articleSuccess, setArticleSuccess] = React.useState(false);
  const [editingArticleId, setEditingArticleId] = React.useState(null);
  const [copiedArticleId, setCopiedArticleId] = React.useState(null);
  const [commentReplies, setCommentReplies] = React.useState({});
  const [replySavingId, setReplySavingId] = React.useState(null);

  const [leads, setLeads] = React.useState([]);

  const emptyAdForm = {
    title: '',
    price: '',
    priceUSD: '',
    category: 'Medical Equipment',
    location: '',
    duration: '30 Days (Active)',
    description: '',
    sellerName: '',
    sellerWhatsapp: '',
    imageUrl: '',
    productUrl: '',
  };
  const [adForm, setAdForm] = React.useState(emptyAdForm);
  const [adSuccess, setAdSuccess] = React.useState(false);
  const [editingAdId, setEditingAdId] = React.useState(null);

  const emptyProjForm = {
    title: '',
    subtitle: '',
    category: 'Health-Tech & Medical Apps',
    client: '',
    duration: '',
    metrics: '',
    tags: '',
    description: '',
    liveUrl: '',
    imageUrl: '',
  };
  const [projForm, setProjForm] = React.useState(emptyProjForm);
  const [projSuccess, setProjSuccess] = React.useState(false);
  const [editingProjId, setEditingProjId] = React.useState(null);

  const portalMode = portalType || (window.location.hash === '#contributor' ? 'contributor' : 'admin');

  const loadAdminPrivateData = React.useCallback(async () => {
    try {
      const [{ data: pendingArts }, { data: contribs }, { data: dbLeads }] = await Promise.all([
        supabase.from('articles').select('*').order('created_at', { ascending: false }),
        supabase.from('contributors').select('*').order('created_at', { ascending: false }),
        supabase.from('leads').select('*').order('created_at', { ascending: false }),
      ]);
      if (pendingArts && onUpdateArticles) {
        const { data: comments } = await supabase.from('article_comments').select('*').order('created_at', { ascending: true });
        const { data: engagement } = await supabase.from('article_engagement').select('*');
        onUpdateArticles(pendingArts.map((a) => mapArticleFromDb(a, comments || [], engagement || [])));
      }
      if (contribs && onUpdateContributors) {
        onUpdateContributors(contribs.map(mapContributorFromDb));
      }
      if (dbLeads) {
        setLeads(
          dbLeads.map((l) => ({
            id: l.id,
            service: l.service,
            name: l.name,
            email: l.email,
            phone: l.phone,
            budget: l.budget,
            details: l.details,
            date: l.created_at,
          }))
        );
      }
    } catch (err) {}
  }, []);

  const mapContributorToAuthorRole = (contrib) => {
    if (!contrib) return 'verified-doctor';
    if (contrib.pillar === 'business') return 'business-strategist';
    if (contrib.pillar === 'tech') return 'tech-contributor';
    const rn = (contrib.role_name || contrib.roleName || '').toLowerCase();
    if (rn.includes('nurse')) return 'nurse-contributor';
    if (rn.includes('pharm')) return 'pharmacist-contributor';
    if (rn.includes('lab')) return 'medlab-contributor';
    if (rn.includes('student') || rn.includes('scholar')) return 'medical-scholar';
    return 'verified-doctor';
  };

  React.useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data?.session?.user;
      if (!user) return;
      if (portalMode === 'admin') {
        const { data: adminRow } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
        if (adminRow) {
          setRole('admin');
          loadAdminPrivateData();
        }
      } else {
        const { data: contribRow } = await supabase
          .from('contributors')
          .select('*')
          .or(`user_id.eq.${user.id},email.ilike.${user.email}`)
          .maybeSingle();
        if (contribRow && contribRow.status === 'approved') {
          setRole('doctor');
          setArticleForm((p) => ({
            ...p,
            authorName: contribRow.name || p.authorName,
            authorCredential: contribRow.credentials || p.authorCredential,
            authorRole: mapContributorToAuthorRole(contribRow),
            authorBio: contribRow.bio || p.authorBio,
          }));
        }
      }
    });
  }, [portalMode, loadAdminPrivateData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setAuthLoading(true);
    try {
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: passcode,
      });
      if (signInErr) {
        setError(signInErr.message || 'Invalid email or password.');
        setAuthLoading(false);
        return;
      }

      if (portalMode === 'admin') {
        const { data: adminRow } = await supabase.from('admin_users').select('user_id').eq('user_id', data.user.id).maybeSingle();
        if (!adminRow) {
          await supabase.auth.signOut();
          setError('Signed in, but this account is not authorized as an Admin.');
          setAuthLoading(false);
          return;
        }
        setRole('admin');
        await loadAdminPrivateData();
      } else {
        const { data: contribRow } = await supabase
          .from('contributors')
          .select('*')
          .or(`user_id.eq.${data.user.id},email.ilike.${data.user.email}`)
          .maybeSingle();

        if (!contribRow) {
          await supabase.auth.signOut();
          setError('No contributor application found for this email. Please register first.');
          setAuthLoading(false);
          return;
        }
        if (contribRow.status !== 'approved') {
          await supabase.auth.signOut();
          setError('Your contributor application is still pending Admin approval. Please check back once approved.');
          setAuthLoading(false);
          return;
        }
        setRole('doctor');
        setArticleForm((p) => ({
          ...p,
          authorName: contribRow.name || p.authorName,
          authorCredential: contribRow.credentials || p.authorCredential,
          authorRole: mapContributorToAuthorRole(contribRow),
          authorBio: contribRow.bio || p.authorBio,
        }));
      }
    } catch (err) {
      setError('Unable to sign in. Please check your connection.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegisterContributor = async (e) => {
    e.preventDefault();
    setError('');
    if ((regForm.password || '').length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    let calculatedRole = 'Tech & Systems Specialist';
    if (regForm.pillar === 'business') {
      calculatedRole = 'Business Growth Strategist';
    } else if (regForm.pillar === 'medical') {
      const creds = (regForm.credentials || '').toLowerCase();
      if (creds.includes('student') || creds.includes('scholar') || creds.includes('mbbs student')) {
        calculatedRole = 'Medical Scholar / Student';
      } else if (creds.includes('nurse') || creds.includes('rn') || creds.includes('midwife')) {
        calculatedRole = 'Registered Nurse / Midwife';
      } else if (creds.includes('pharm') || creds.includes('pharmacist')) {
        calculatedRole = 'Clinical Pharmacist';
      } else if (creds.includes('lab') || creds.includes('mls') || creds.includes('medlab')) {
        calculatedRole = 'Medical Laboratory Scientist';
      } else {
        calculatedRole = 'Healthcare & Medical Professional';
      }
    }

    setAuthLoading(true);
    try {
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email: regForm.email.trim(),
        password: regForm.password,
        options: {
          data: { full_name: regForm.name.trim() },
        },
      });
      if (signUpErr) {
        setError(signUpErr.message || 'Could not create contributor account.');
        setAuthLoading(false);
        return;
      }

      const newContrib = {
        id: Date.now(),
        name: regForm.name.trim(),
        email: regForm.email.trim(),
        pillar: regForm.pillar,
        roleName: calculatedRole,
        credentials: regForm.credentials.trim(),
        licenseOrLink: regForm.licenseOrLink.trim(),
        bio: regForm.bio.trim(),
        status: 'pending',
        date: 'Just now',
      };

      await supabase.from('contributors').insert({
        user_id: signUpData?.user?.id || null,
        name: newContrib.name,
        email: newContrib.email,
        pillar: newContrib.pillar,
        role_name: newContrib.roleName,
        credentials: newContrib.credentials,
        license_or_link: newContrib.licenseOrLink,
        bio: newContrib.bio,
        status: 'pending',
      });

      if (onUpdateContributors) {
        onUpdateContributors([newContrib, ...contributors]);
      }
      setRegSuccess(true);
      setRegForm({ name: '', email: '', password: '', pillar: 'medical', credentials: '', licenseOrLink: '', bio: '' });
      setTimeout(() => setRegSuccess(false), 12000);
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleApproveContributor = async (id) => {
    try {
      await supabase.from('contributors').update({ status: 'approved' }).eq('id', id);
    } catch (err) {}
    if (onUpdateContributors) {
      onUpdateContributors(contributors.map((c) => (c.id === id ? { ...c, status: 'approved' } : c)));
    }
  };

  const handleRejectContributor = async (id) => {
    try {
      await supabase.from('contributors').delete().eq('id', id);
    } catch (err) {}
    if (onUpdateContributors) {
      onUpdateContributors(contributors.filter((c) => c.id !== id));
    }
  };

  const handleStartEditArticle = (art) => {
    setEditingArticleId(art.id);
    setArticleForm({
      title: art.title || '',
      category: art.category || 'Health & Medicine',
      authorName: art.authorName || '',
      authorCredential: art.authorCredential || '',
      authorRole: art.authorRole || 'verified-doctor',
      authorBio: art.authorBio || '',
      coverImage: art.coverImage || '',
      content: art.content || '',
    });
    setActiveTab('write');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditArticle = () => {
    setEditingArticleId(null);
    setArticleForm(emptyArticleForm);
  };

  const handleCopyArticleLink = (articleId) => {
    const url = `${window.location.origin}/#article-${articleId}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch (err) {}
      document.body.removeChild(ta);
    }
    setCopiedArticleId(articleId);
    setTimeout(() => setCopiedArticleId(null), 2500);
  };

  const handlePublishArticle = async (e) => {
    e.preventDefault();
    const wordCount = articleForm.content.split(/\s+/).length;
    const status = role === 'admin' ? 'approved' : 'pending';
    const readTime = `${Math.max(1, Math.ceil(wordCount / 180))} min`;
    const pubDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    if (editingArticleId) {
      const updatePayload = {
        title: articleForm.title.trim(),
        category: articleForm.category,
        author_name: articleForm.authorName.trim(),
        author_credential: articleForm.authorCredential.trim(),
        author_role: articleForm.authorRole,
        author_bio: articleForm.authorBio?.trim() || null,
        read_time: readTime,
        cover_image: articleForm.coverImage.trim(),
        content: articleForm.content.trim(),
      };
      try {
        await supabase.from('articles').update(updatePayload).eq('id', editingArticleId);
      } catch (err) {}

      onUpdateArticles(
        articles.map((a) =>
          a.id === editingArticleId
            ? {
                ...a,
                title: updatePayload.title,
                category: updatePayload.category,
                authorName: updatePayload.author_name,
                authorCredential: updatePayload.author_credential,
                authorRole: updatePayload.author_role,
                authorBio: updatePayload.author_bio || '',
                readTime: updatePayload.read_time,
                coverImage: updatePayload.cover_image,
                content: updatePayload.content,
              }
            : a
        )
      );
      setEditingArticleId(null);
      setArticleForm(emptyArticleForm);
      setArticleSuccess(true);
      setTimeout(() => setArticleSuccess(false), 4000);
      return;
    }

    let savedArt = {
      id: Date.now(),
      ...articleForm,
      status,
      date: pubDate,
      readTime,
      views: 0,
      likes: 0,
      comments: [],
    };

    try {
      const { data } = await supabase
        .from('articles')
        .insert({
          title: articleForm.title.trim(),
          category: articleForm.category,
          author_name: articleForm.authorName.trim(),
          author_credential: articleForm.authorCredential.trim(),
          author_role: articleForm.authorRole,
          author_bio: articleForm.authorBio?.trim() || null,
          status,
          read_time: readTime,
          published_date: pubDate,
          cover_image: articleForm.coverImage.trim(),
          content: articleForm.content.trim(),
        })
        .select()
        .single();
      if (data) {
        savedArt = mapArticleFromDb(data, [], []);
      }
    } catch (err) {}

    onUpdateArticles([savedArt, ...articles]);
    if (status === 'approved') {
      sendAdminPushNotification({
        title: `📰 New ${articleForm.category} Article`,
        body: `${articleForm.title.trim()} — by ${articleForm.authorName.trim()}`,
        url: `/#article-${savedArt.id}`,
        tag: `article-${savedArt.id}`,
      });
    }
    setArticleForm(emptyArticleForm);
    setArticleSuccess(true);
    setTimeout(() => setArticleSuccess(false), 4000);
  };

  const handleSaveCommentReply = async (articleId, commentId) => {
    const replyText = (commentReplies[commentId] || '').trim();
    if (!replyText) return;
    setReplySavingId(commentId);
    try {
      await supabase.from('article_comments').update({ author_reply: replyText }).eq('id', commentId);
    } catch (err) {}
    onUpdateArticles(
      articles.map((a) =>
        a.id === articleId
          ? {
              ...a,
              comments: (a.comments || []).map((c) => (c.id === commentId ? { ...c, authorReply: replyText } : c)),
            }
          : a
      )
    );
    setCommentReplies((prev) => ({ ...prev, [commentId]: '' }));
    setReplySavingId(null);
  };

  const handleDeleteComment = async (articleId, commentId) => {
    if (!window.confirm('Delete this reader comment permanently?')) return;
    try {
      await supabase.from('article_comments').delete().eq('id', commentId);
    } catch (err) {}
    onUpdateArticles(
      articles.map((a) =>
        a.id === articleId
          ? {
              ...a,
              comments: (a.comments || []).filter((c) => c.id !== commentId),
            }
          : a
      )
    );
  };

  const handleApproveArticle = async (articleId) => {
    try {
      await supabase.from('articles').update({ status: 'approved' }).eq('id', articleId);
    } catch (err) {}
    const approvedArt = articles.find((a) => a.id === articleId);
    onUpdateArticles(articles.map((a) => (a.id === articleId ? { ...a, status: 'approved' } : a)));
    if (approvedArt) {
      sendAdminPushNotification({
        title: `📰 New ${approvedArt.category || 'Health & Tech'} Article`,
        body: `${approvedArt.title} — by ${approvedArt.authorName}`,
        url: `/#article-${articleId}`,
        tag: `article-${articleId}`,
      });
    }
  };

  const handleRejectArticle = async (articleId) => {
    try {
      await supabase.from('articles').delete().eq('id', articleId);
    } catch (err) {}
    onUpdateArticles(articles.filter((a) => a.id !== articleId));
  };

  const handleStartEditAd = (ad) => {
    setEditingAdId(ad.id);
    setAdForm({
      title: ad.title || '',
      price: ad.price || '',
      priceUSD: ad.priceUSD || '',
      category: ad.category || 'Medical Equipment',
      location: ad.location || '',
      duration: ad.duration || '30 Days (Active)',
      description: ad.description || '',
      sellerName: ad.sellerName || '',
      sellerWhatsapp: ad.sellerWhatsapp || '',
      imageUrl: ad.imageUrl || '',
      productUrl: ad.productUrl || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditAd = () => {
    setEditingAdId(null);
    setAdForm(emptyAdForm);
  };

  const handleAddAd = async (e) => {
    e.preventDefault();
    const cleanWhatsapp = adForm.sellerWhatsapp.replace(/[^0-9]/g, '');
    const payload = {
      title: adForm.title.trim(),
      price: adForm.price.trim(),
      price_usd: adForm.priceUSD.trim() || null,
      category: adForm.category,
      location: adForm.location.trim() || null,
      duration: adForm.duration || null,
      description: adForm.description.trim(),
      seller_name: adForm.sellerName.trim(),
      seller_whatsapp: cleanWhatsapp,
      image_url: adForm.imageUrl.trim(),
      product_url: adForm.productUrl.trim() || null,
      featured: true,
    };

    if (editingAdId) {
      try {
        await supabase.from('ads').update(payload).eq('id', editingAdId);
      } catch (err) {}
      const updated = ads.map((a) =>
        a.id === editingAdId
          ? {
              ...a,
              ...adForm,
              sellerWhatsapp: cleanWhatsapp,
            }
          : a
      );
      onUpdateAds(updated);
      setEditingAdId(null);
    } else {
      let newAd = {
        id: Date.now(),
        ...adForm,
        sellerWhatsapp: cleanWhatsapp,
        featured: true,
      };
      try {
        const { data } = await supabase.from('ads').insert(payload).select().single();
        if (data) newAd = mapAdFromDb(data);
      } catch (err) {}
      onUpdateAds([newAd, ...ads]);
      sendAdminPushNotification({
        title: '🛍️ New Product on AQMedTech',
        body: `${newAd.title} (${newAd.price}) is now available in the Marketplace!`,
        url: '/#marketplace',
        tag: `ad-${newAd.id}`,
      });
    }
    setAdForm(emptyAdForm);
    setAdSuccess(true);
    setTimeout(() => setAdSuccess(false), 3000);
  };

  const handleDeleteAd = async (adId) => {
    try {
      await supabase.from('ads').delete().eq('id', adId);
    } catch (err) {}
    onUpdateAds(ads.filter((a) => a.id !== adId));
  };

  const handleStartEditProject = (proj) => {
    setEditingProjId(proj.id);
    setProjForm({
      title: proj.title || '',
      subtitle: proj.subtitle || '',
      category: proj.category || 'Health-Tech & Medical Apps',
      client: proj.client || '',
      duration: proj.duration || '',
      metrics: proj.metrics || '',
      tags: Array.isArray(proj.techStack) ? proj.techStack.join(', ') : Array.isArray(proj.tags) ? proj.tags.join(', ') : '',
      description: proj.description || '',
      liveUrl: proj.liveUrl && proj.liveUrl !== '#' ? proj.liveUrl : '',
      imageUrl: proj.imageUrl || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditProject = () => {
    setEditingProjId(null);
    setProjForm(emptyProjForm);
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    const currentList = portfolio || [];
    const parsedTags = projForm.tags ? projForm.tags.split(',').map((t) => t.trim()).filter(Boolean) : ['React', 'Next.js', 'Tailwind'];
    const payload = {
      title: projForm.title.trim(),
      subtitle: projForm.subtitle ? projForm.subtitle.trim() : projForm.client ? `Client: ${projForm.client.trim()}` : 'Custom Application',
      category: projForm.category,
      client: projForm.client ? projForm.client.trim() : 'Confidential Client',
      duration: projForm.duration ? projForm.duration.trim() : '4 Weeks',
      metrics: projForm.metrics ? projForm.metrics.trim() : '100% Satisfaction',
      tech_stack: parsedTags,
      description: projForm.description.trim(),
      live_url: projForm.liveUrl ? projForm.liveUrl.trim() : null,
      image_url: projForm.imageUrl ? projForm.imageUrl.trim() : 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600',
      featured: true,
      year: new Date().getFullYear(),
    };

    let updated;
    if (editingProjId) {
      try {
        await supabase.from('portfolio').update(payload).eq('id', editingProjId);
      } catch (err) {}
      updated = currentList.map((p) =>
        p.id === editingProjId
          ? {
              ...p,
              title: payload.title,
              subtitle: payload.subtitle,
              category: payload.category,
              client: payload.client,
              duration: payload.duration,
              metrics: payload.metrics,
              techStack: parsedTags,
              description: payload.description,
              liveUrl: payload.live_url || '',
              imageUrl: payload.image_url,
            }
          : p
      );
      setEditingProjId(null);
    } else {
      let newProj = {
        id: Date.now(),
        title: payload.title,
        subtitle: payload.subtitle,
        category: payload.category,
        client: payload.client,
        duration: payload.duration,
        metrics: payload.metrics,
        techStack: parsedTags,
        description: payload.description,
        liveUrl: payload.live_url || '',
        imageUrl: payload.image_url,
        featured: true,
        year: payload.year,
      };
      try {
        const { data } = await supabase.from('portfolio').insert(payload).select().single();
        if (data) newProj = mapPortfolioFromDb(data);
      } catch (err) {}
      updated = [newProj, ...currentList];
    }

    if (onUpdatePortfolio) {
      onUpdatePortfolio(updated);
    }
    setProjForm(emptyProjForm);
    setProjSuccess(true);
    setTimeout(() => setProjSuccess(false), 4000);
  };

  const handleDeleteProject = async (projId) => {
    if (!window.confirm('Are you sure you want to remove this project from your portfolio?')) return;
    try {
      await supabase.from('portfolio').delete().eq('id', projId);
    } catch (err) {}
    const currentList = portfolio || [];
    const updated = currentList.filter((p) => p.id !== projId);
    if (onUpdatePortfolio) {
      onUpdatePortfolio(updated);
    }
  };

  if (!role) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xl max-w-lg w-full">
          <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-4 font-black text-2xl">
            {portalMode === 'admin' ? '🛡️' : '🩺'}
          </div>
          <h2 className="text-2xl font-black text-slate-900 text-center mb-1">
            {portalMode === 'admin' ? 'AQMedTech Admin Portal' : 'Contributor & Author Studio'}
          </h2>
          <p className="text-slate-500 text-xs text-center mb-6">
            {portalMode === 'admin'
              ? 'Secured by Supabase Auth. Sign in with your Admin email and password.'
              : 'Multi-disciplinary publishing desk for Doctors, Tech Innovators & Business Strategists.'}
          </p>

          {portalMode === 'contributor' && (
            <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
              <button
                type="button"
                onClick={() => {
                  setContributorSubTab('login');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  contributorSubTab === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                🔑 Author Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setContributorSubTab('register');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  contributorSubTab === 'register' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                📝 Register as Contributor
              </button>
            </div>
          )}

          {portalMode === 'admin' || contributorSubTab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="email"
                required
                placeholder={portalMode === 'admin' ? 'Admin Email (e.g. aqmedtech1@gmail.com)' : 'Your Registered Email Address'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-sm"
              />
              <input
                type="password"
                required
                placeholder={portalMode === 'admin' ? 'Enter Admin Password...' : 'Enter Your Account Password...'}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-sm"
              />
              {error && <p className="text-xs text-red-600 font-semibold bg-red-50 p-2.5 rounded-lg border border-red-200 text-center">{error}</p>}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm rounded-xl shadow"
              >
                {authLoading ? 'Signing in...' : portalMode === 'admin' ? 'Unlock Admin Command →' : 'Sign In to Author Studio →'}
              </button>
            </form>
          ) : (
            <div>
              {regSuccess ? (
                <div className="p-4 bg-teal-50 border border-teal-200 rounded-2xl text-center space-y-2">
                  <div className="text-3xl">🎉</div>
                  <h4 className="font-bold text-teal-900 text-sm">Application Submitted Successfully!</h4>
                  <p className="text-xs text-teal-800 leading-relaxed">
                    Your account and credentials have been submitted for review. If prompted, confirm your email address, and once approved by the AQMedTech Editorial Board, sign in with your email and password.
                  </p>
                  <button
                    onClick={() => {
                      setContributorSubTab('login');
                      setRegSuccess(false);
                    }}
                    className="mt-3 px-4 py-2 bg-teal-600 text-white text-xs font-bold rounded-xl shadow hover:bg-teal-700"
                  >
                    Proceed to Author Sign In →
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegisterContributor} className="space-y-3.5 text-left">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Domain of Expertise *</label>
                    <select
                      value={regForm.pillar}
                      onChange={(e) => setRegForm((p) => ({ ...p, pillar: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-500 focus:outline-none bg-slate-50"
                    >
                      <option value="medical">🩺 Healthcare &amp; Medical Scholars (Doctors, Nurses, Pharmacists, MedLab &amp; MBBS/Health Students)</option>
                      <option value="tech">💻 Tech &amp; Digital Health Specialist (Software Engineer, AI, Data)</option>
                      <option value="business">📈 Business &amp; Growth Strategist (Healthcare Administrator, Consultant)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder={regForm.pillar === 'medical' ? 'e.g. Dr. Tunde Adebayo or Fatima Bello' : 'e.g. Chukwudi Okafor'}
                        value={regForm.name}
                        onChange={(e) => setRegForm((p) => ({ ...p, name: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. name@hospital.com or university email"
                        value={regForm.email}
                        onChange={(e) => setRegForm((p) => ({ ...p, email: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {regForm.pillar === 'medical' ? 'Specialty / Degree / Level *' : regForm.pillar === 'tech' ? 'Role / Tech Stack *' : 'Title / Domain *'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={
                          regForm.pillar === 'medical'
                            ? 'e.g. MBBS, RN, PharmD, MLS, or 500L MBBS Student'
                            : regForm.pillar === 'tech'
                            ? 'e.g. Senior React Engineer'
                            : 'e.g. Hospital Operations Lead'
                        }
                        value={regForm.credentials}
                        onChange={(e) => setRegForm((p) => ({ ...p, credentials: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {regForm.pillar === 'medical' ? 'License / Student ID / University *' : 'LinkedIn / GitHub / Portfolio *'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={regForm.pillar === 'medical' ? 'e.g. MDCN, NMCN, MLSCN or School Matric/Dept' : 'https://linkedin.com/in/...'}
                        value={regForm.licenseOrLink}
                        onChange={(e) => setRegForm((p) => ({ ...p, licenseOrLink: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Create Account Password (min. 6 characters) *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Choose a secure password for your Author Studio login"
                      value={regForm.password}
                      onChange={(e) => setRegForm((p) => ({ ...p, password: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Short Author Biography *</label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Brief summary of your clinical, technical, or business expertise..."
                      value={regForm.bio}
                      onChange={(e) => setRegForm((p) => ({ ...p, bio: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 focus:outline-none resize-none"
                    />
                  </div>

                  {error && <p className="text-xs text-red-600 font-semibold bg-red-50 p-2 rounded-lg border border-red-200 text-center">{error}</p>}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow"
                  >
                    {authLoading ? 'Submitting Application...' : 'Submit Contributor Application →'}
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400 text-center">
            <p>Public visitors can read and comment freely on the News Hub.</p>
            <button onClick={onExit} className="mt-2 text-blue-600 hover:underline font-semibold">
              Return to Home Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {role === 'admin' ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                🛡️ Administrator Command (Supabase Live)
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-200">
                🩺 Verified Doctor / Writer Studio
              </span>
            )}
          </div>
          <h2 className="text-3xl font-black text-slate-900">{role === 'admin' ? 'AQMedTech Admin Center' : 'Author Publishing Desk'}</h2>
          <p className="text-slate-500 text-xs">
            {role === 'admin' ? 'Full administrative control over articles, ads, portfolio & leads.' : 'Authorized medical and technical publication desk.'}
          </p>
        </div>
        <button
          onClick={async () => {
            await supabase.auth.signOut();
            setRole(null);
            onExit();
          }}
          className="px-3.5 py-2 text-xs font-bold text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
        >
          Lock &amp; Logout
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setActiveTab('write')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'write' ? 'bg-blue-600 text-white shadow' : 'bg-white border text-slate-600'
          }`}
        >
          ✍️ Submit Article
        </button>
        {role === 'admin' && (
          <>
            <button
              onClick={() => {
                loadAdminPrivateData();
                setActiveTab('moderation');
              }}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all relative ${
                activeTab === 'moderation' ? 'bg-blue-600 text-white shadow' : 'bg-white border text-slate-600'
              }`}
            >
              ⚖️ Review Articles &amp; Comments ({articles.filter((a) => a.status === 'pending').length})
              {articles.filter((a) => a.status === 'pending').length > 0 && <span className="ml-1.5 w-2 h-2 rounded-full bg-red-500 inline-block animate-ping" />}
            </button>
            <button
              onClick={() => {
                loadAdminPrivateData();
                setActiveTab('contributors');
              }}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all relative ${
                activeTab === 'contributors' ? 'bg-blue-600 text-white shadow' : 'bg-white border text-slate-600'
              }`}
            >
              👥 Contributors ({contributors.filter((c) => c.status === 'pending').length})
              {contributors.filter((c) => c.status === 'pending').length > 0 && <span className="ml-1.5 w-2 h-2 rounded-full bg-amber-500 inline-block animate-ping" />}
            </button>
            <button
              onClick={() => setActiveTab('ads')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'ads' ? 'bg-blue-600 text-white shadow' : 'bg-white border text-slate-600'
              }`}
            >
              📦 Manage Ads
            </button>
            <button
              onClick={() => setActiveTab('portfolio')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'portfolio' ? 'bg-blue-600 text-white shadow' : 'bg-white border text-slate-600'
              }`}
            >
              🚀 Add Portfolio Project
            </button>
            <button
              onClick={() => {
                loadAdminPrivateData();
                setActiveTab('leads');
              }}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'leads' ? 'bg-blue-600 text-white shadow' : 'bg-white border text-slate-600'
              }`}
            >
              📬 Inquiries / Leads ({leads.length})
            </button>
          </>
        )}
      </div>

      {activeTab === 'write' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-1">
              <h3 className="text-xl font-bold text-slate-900">
                {editingArticleId
                  ? '✏️ Edit Published Article'
                  : role === 'admin'
                    ? 'Publish a Medical or Tech Article'
                    : 'Submit an Article for Editorial Review'}
              </h3>
              {editingArticleId && (
                <button
                  type="button"
                  onClick={handleCancelEditArticle}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500 mb-4">
              {editingArticleId
                ? 'Update the headline, cover image, author details, or body text below and save.'
                : role === 'admin'
                  ? 'As an Administrator, articles you publish go live immediately.'
                  : 'Submitted articles are verified by the AQMedTech Editorial Board before appearing on the public feed.'}
            </p>

            {articleSuccess && (
              <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs font-bold rounded-xl border border-green-200">
                {role === 'admin'
                  ? '🎉 Article saved and live in the News Hub!'
                  : '🎉 Article submitted successfully! It has been placed in the Admin review queue for approval.'}
              </div>
            )}
          <form onSubmit={handlePublishArticle} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Article Headline *</label>
              <input
                type="text"
                required
                placeholder="e.g. Preventing Cardiovascular Disease in Urban Professionals"
                value={articleForm.title}
                onChange={(e) => setArticleForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Category *</label>
                <select
                  value={articleForm.category}
                  onChange={(e) => setArticleForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                >
                  <option>Health &amp; Medicine</option>
                  <option>Tech &amp; Innovation</option>
                  <option>Business Growth</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Author Verification Badge *</label>
                <select
                  value={articleForm.authorRole}
                  onChange={(e) => setArticleForm((p) => ({ ...p, authorRole: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                >
                  <option value="verified-doctor">Verified Medical Doctor (🩺 Doctor)</option>
                  <option value="nurse-contributor">Registered Nurse / Midwife (🏥 Nurse)</option>
                  <option value="pharmacist-contributor">Clinical Pharmacist (💊 Pharmacist)</option>
                  <option value="medlab-contributor">Medical Laboratory Scientist (🔬 MedLab)</option>
                  <option value="medical-scholar">Medical / Clinical Student (🎓 Med Scholar)</option>
                  <option value="tech-contributor">Tech &amp; Software Contributor (💻 Tech)</option>
                  <option value="business-strategist">Business &amp; Growth Strategist (📈 Business)</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Author Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Tunde Adebayo"
                  value={articleForm.authorName}
                  onChange={(e) => setArticleForm((p) => ({ ...p, authorName: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Medical/Professional Credentials *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MBBS, FWACS - Consultant Surgeon"
                  value={articleForm.authorCredential}
                  onChange={(e) => setArticleForm((p) => ({ ...p, authorCredential: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Author Mini-Biography (Displays in article bio card)</label>
              <input
                type="text"
                placeholder="e.g. Consultant Surgeon with 10+ years experience in laparoscopic procedures..."
                value={articleForm.authorBio || ''}
                onChange={(e) => setArticleForm((p) => ({ ...p, authorBio: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Cover Image (Upload Photo or Paste URL) *</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  required
                  placeholder="https://images.unsplash.com/... or upload below"
                  value={articleForm.coverImage}
                  onChange={(e) => setArticleForm((p) => ({ ...p, coverImage: e.target.value }))}
                  className="flex-1 px-4 py-2.5 rounded-xl border text-sm"
                />
                <label className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap">
                  <span>📁 Browse &amp; Auto-Compress</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (file) {
                        try {
                          const url = await uploadMediaImage(file, 'articles', 1200);
                          setArticleForm((p) => ({ ...p, coverImage: url }));
                        } catch (err) {
                          console.error('Upload failed', err);
                        }
                      }
                    }}
                  />
                </label>
              </div>
              {articleForm.coverImage && (
                <div className="mt-2 h-24 w-40 rounded-xl overflow-hidden border border-slate-200">
                  <img src={articleForm.coverImage} alt="Cover preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Article Body (Paragraphs separated by blank lines) *</label>
              <textarea
                rows={8}
                required
                placeholder="Write the full article content here..."
                value={articleForm.content}
                onChange={(e) => setArticleForm((p) => ({ ...p, content: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm resize-none"
              />
            </div>
            <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow">
              {editingArticleId
                ? 'Save Article Changes ✅'
                : role === 'admin'
                  ? 'Publish Article Instantly 🚀'
                  : 'Submit Article for Review 📤'}
            </button>
          </form>
        </div>

        {role === 'admin' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  📚 Published Articles ({articles.filter((a) => a.status === 'approved' || !a.status).length})
                </h3>
                <p className="text-xs text-slate-500">Copy direct article links for WhatsApp status, or edit and remove published articles.</p>
              </div>
            </div>

            {articles.filter((a) => a.status === 'approved' || !a.status).length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No published articles yet.</p>
            ) : (
              <div className="space-y-3">
                {articles
                  .filter((a) => a.status === 'approved' || !a.status)
                  .map((art) => (
                    <div
                      key={art.id}
                      className="p-4 rounded-xl border border-slate-200 hover:border-blue-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        {art.coverImage && (
                          <img
                            src={art.coverImage}
                            alt={art.title}
                            className="w-16 h-12 rounded-lg object-cover border border-slate-200 shrink-0 hidden sm:block"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-0.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">{art.category}</span>
                            <span className="text-[11px] text-slate-400">{art.date}</span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm truncate">{art.title}</h4>
                          <p className="text-xs text-slate-500 truncate">
                            By {art.authorName} {art.authorCredential ? `(${art.authorCredential})` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyArticleLink(art.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            copiedArticleId === art.id
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {copiedArticleId === art.id ? '✅ Copied!' : '🔗 Copy Link'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEditArticle(art)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete "${art.title}" permanently?`)) {
                              handleRejectArticle(art.id);
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
        </div>
      )}

      {activeTab === 'moderation' && role === 'admin' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-1">Article Review &amp; Editorial Queue</h3>
            <p className="text-xs text-slate-500 mb-6">Review doctor and contributor submissions before they appear in the public feed.</p>

            {articles.filter((a) => a.status === 'pending').length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl">
                <div className="text-3xl mb-2">✅</div>
                <p className="text-sm font-semibold text-slate-700">All submissions are reviewed!</p>
                <p className="text-xs text-slate-400 mt-1">When a writer submits a new article, it will appear here for your one-click approval.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {articles
                  .filter((a) => a.status === 'pending')
                  .map((art) => (
                    <div key={art.id} className="p-5 rounded-2xl border border-amber-200 bg-amber-50/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900 uppercase">Pending Review</span>
                          <span className="text-xs text-slate-400 font-semibold">{art.category}</span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-base mb-1">{art.title}</h4>
                        <p className="text-xs text-slate-600 mb-2">
                          By <strong className="text-slate-800">{art.authorName}</strong> ({art.authorCredential})
                        </p>
                        <p className="text-xs text-slate-500 line-clamp-2 max-w-2xl">{art.content}</p>
                      </div>
                      <div className="flex items-center gap-2 w-full md:w-auto">
                        <button
                          onClick={() => handleApproveArticle(art.id)}
                          className="flex-1 md:flex-none px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-bold shadow"
                        >
                          ✅ Approve &amp; Publish
                        </button>
                        <button
                          onClick={() => handleRejectArticle(art.id)}
                          className="flex-1 md:flex-none px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl text-xs font-bold"
                        >
                          Reject / Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            {(() => {
              const allComments = articles.flatMap((art) =>
                (art.comments || []).map((c) => ({
                  ...c,
                  articleId: art.id,
                  articleTitle: art.title,
                }))
              );
              return (
                <>
                  <h3 className="text-xl font-bold text-slate-900 mb-1">
                    💬 Reader Comments &amp; Verified Replies ({allComments.length})
                  </h3>
                  <p className="text-xs text-slate-500 mb-6">
                    Reply to reader questions with a Verified Author Response or delete spam comments.
                  </p>
                  {allComments.length === 0 ? (
                    <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-2xl">
                      <p className="text-sm font-semibold text-slate-700">No reader comments yet.</p>
                      <p className="text-xs text-slate-400 mt-1">Questions and comments left on articles will appear here.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {allComments.map((c) => (
                        <div key={`${c.articleId}-${c.id}`} className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                                📰 {c.articleTitle}
                              </span>
                              <div className="mt-1.5 flex items-center gap-2">
                                <span className="font-bold text-sm text-slate-900">{c.name}</span>
                                <span className="text-[11px] text-slate-400">{c.date}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(c.articleId, c.id)}
                              className="self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                            >
                              Delete
                            </button>
                          </div>

                          <p className="text-sm text-slate-700 bg-white p-3 rounded-xl border border-slate-200">{c.text}</p>

                          {c.authorReply && (
                            <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-slate-700">
                              <span className="font-bold text-teal-800 block mb-0.5">✓ Current Verified Author Response:</span>
                              {c.authorReply}
                            </div>
                          )}

                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              placeholder={c.authorReply ? 'Write an updated verified reply...' : 'Write a verified author reply...'}
                              value={commentReplies[c.id] || ''}
                              onChange={(e) => setCommentReplies((prev) => ({ ...prev, [c.id]: e.target.value }))}
                              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:border-blue-500 focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={replySavingId === c.id || !(commentReplies[c.id] || '').trim()}
                              onClick={() => handleSaveCommentReply(c.articleId, c.id)}
                              className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white shadow-sm whitespace-nowrap"
                            >
                              {replySavingId === c.id
                                ? 'Saving...'
                                : c.authorReply
                                  ? '✅ Update Reply'
                                  : '✅ Save Verified Reply'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {activeTab === 'contributors' && role === 'admin' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-xl font-bold text-slate-900">👥 Contributor Management Desk</h3>
              <p className="text-xs text-slate-500">Approve, verify, or revoke access for Medical, Tech &amp; Business authors.</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                {contributors.filter((c) => c.status === 'approved').length} Active
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                {contributors.filter((c) => c.status === 'pending').length} Pending Review
              </span>
            </div>
          </div>

          <div className="mb-8">
            <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
              Pending Contributor Applications ({contributors.filter((c) => c.status === 'pending').length})
            </h4>

            {contributors.filter((c) => c.status === 'pending').length === 0 ? (
              <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 text-center text-xs text-slate-400">
                No pending contributor applications at this time.
              </div>
            ) : (
              <div className="space-y-3">
                {contributors
                  .filter((c) => c.status === 'pending')
                  .map((c) => {
                    const pillarIcon =
                      c.pillar === 'medical'
                        ? c.roleName && c.roleName.includes('Nurse')
                          ? '🏥'
                          : c.roleName && c.roleName.includes('Student')
                          ? '🎓'
                          : c.roleName && c.roleName.includes('Lab')
                          ? '🔬'
                          : c.roleName && c.roleName.includes('Pharm')
                          ? '💊'
                          : '🩺'
                        : c.pillar === 'business'
                        ? '📈'
                        : '💻';
                    const pillarName =
                      c.roleName || (c.pillar === 'medical' ? 'Healthcare Contributor' : c.pillar === 'business' ? 'Business Strategist' : 'Tech Specialist');
                    const badgeClass =
                      c.pillar === 'medical'
                        ? 'bg-teal-50 text-teal-800 border-teal-200'
                        : c.pillar === 'business'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-blue-50 text-blue-800 border-blue-200';
                    return (
                      <div key={c.id} className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${badgeClass}`}>
                              {pillarIcon} {pillarName}
                            </span>
                            <span className="text-xs text-slate-400">{c.date}</span>
                          </div>
                          <h5 className="font-bold text-slate-900 text-sm">{c.name}</h5>
                          <p className="text-xs text-blue-600 font-mono mb-1">📧 {c.email}</p>
                          <p className="text-xs text-slate-700 font-semibold mb-1">🎓 {c.credentials}</p>
                          {c.licenseOrLink && (
                            <p className="text-xs text-slate-500 mb-1">
                              🔗 Ref: <span className="font-mono text-slate-700">{c.licenseOrLink}</span>
                            </p>
                          )}
                          {c.bio && <p className="text-xs text-slate-500 italic mt-1 line-clamp-2">&ldquo;{c.bio}&rdquo;</p>}
                        </div>
                        <div className="flex items-center gap-2 w-full md:w-auto">
                          <button
                            onClick={() => handleApproveContributor(c.id)}
                            className="flex-1 md:flex-none px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-bold shadow"
                          >
                            ✅ Approve Contributor
                          </button>
                          <button
                            onClick={() => handleRejectContributor(c.id)}
                            className="flex-1 md:flex-none px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl text-xs font-bold"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
              Approved &amp; Verified Contributors ({contributors.filter((c) => c.status === 'approved').length})
            </h4>
            <div className="space-y-2.5">
              {contributors
                .filter((c) => c.status === 'approved')
                .map((c) => {
                  const pillarIcon =
                    c.pillar === 'medical'
                      ? c.roleName && c.roleName.includes('Nurse')
                        ? '🏥'
                        : c.roleName && c.roleName.includes('Student')
                        ? '🎓'
                        : c.roleName && c.roleName.includes('Lab')
                        ? '🔬'
                        : c.roleName && c.roleName.includes('Pharm')
                        ? '💊'
                        : '🩺'
                      : c.pillar === 'business'
                      ? '📈'
                      : '💻';
                  return (
                    <div key={c.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs">{pillarIcon}</span>
                          <span className="font-bold text-slate-900 text-xs sm:text-sm">{c.name}</span>
                          <span className="text-[10px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded font-bold border border-teal-200">
                            {c.roleName || 'Verified'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {c.credentials} · <span className="font-mono text-slate-600">{c.email}</span>
                        </p>
                      </div>
                      <button
                        onClick={() => handleRejectContributor(c.id)}
                        className="px-3 py-1 text-[11px] text-red-600 hover:bg-red-50 rounded-lg border border-red-200 font-semibold"
                      >
                        Revoke
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ads' && role === 'admin' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-slate-900">
              {editingAdId ? '✏️ Edit Marketplace Advertisement' : 'Post a New Product Advertisement'}
            </h3>
            {editingAdId && (
              <button
                type="button"
                onClick={handleCancelEditAd}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
              >
                Cancel Edit
              </button>
            )}
          </div>
          {adSuccess && <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs font-bold rounded-xl">🎉 Advertisement saved and visible in marketplace!</div>}
          <form onSubmit={handleAddAd} className="space-y-4 mb-8">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Product Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Omron M3 Comfort Blood Pressure Monitor"
                value={adForm.title}
                onChange={(e) => setAdForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Price (₦) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ₦45,000"
                  value={adForm.price}
                  onChange={(e) => setAdForm((p) => ({ ...p, price: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Price in USD (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. $28"
                  value={adForm.priceUSD}
                  onChange={(e) => setAdForm((p) => ({ ...p, priceUSD: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Category *</label>
                <select
                  value={adForm.category}
                  onChange={(e) => setAdForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                >
                  <option>Medical Equipment</option>
                  <option>Health &amp; Wellness</option>
                  <option>Tech &amp; Office Gadgets</option>
                  <option>Software &amp; Digital Services</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Ad Duration / Package</label>
                <select
                  value={adForm.duration || '30 Days (Active)'}
                  onChange={(e) => setAdForm((p) => ({ ...p, duration: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                >
                  <option>7 Days (Weekly Promo)</option>
                  <option>14 Days (Standard)</option>
                  <option>30 Days (Active)</option>
                  <option>Active Partner</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Seller WhatsApp (Digits only, e.g. 2348106440538) *</label>
              <input
                type="text"
                required
                placeholder="2348106440538"
                value={adForm.sellerWhatsapp}
                onChange={(e) => setAdForm((p) => ({ ...p, sellerWhatsapp: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm font-mono"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Seller / Business Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Health Store"
                  value={adForm.sellerName}
                  onChange={(e) => setAdForm((p) => ({ ...p, sellerName: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">City / Location (e.g. Lagos, Abuja) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ikeja, Lagos"
                  value={adForm.location || ''}
                  onChange={(e) => setAdForm((p) => ({ ...p, location: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">🔗 Product / Website Link (Optional)</label>
              <input
                type="url"
                placeholder="https://example.com/product (visitors can click to visit)"
                value={adForm.productUrl || ''}
                onChange={(e) => setAdForm((p) => ({ ...p, productUrl: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Product Photo (Upload Image or Paste URL) *</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  required
                  placeholder="https://images.unsplash.com/... or upload below"
                  value={adForm.imageUrl}
                  onChange={(e) => setAdForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  className="flex-1 px-4 py-2.5 rounded-xl border text-sm"
                />
                <label className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap">
                  <span>📁 Upload &amp; Compress</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (file) {
                        try {
                          const url = await uploadMediaImage(file, 'ads', 800);
                          setAdForm((p) => ({ ...p, imageUrl: url }));
                        } catch (err) {
                          console.error('Upload failed', err);
                        }
                      }
                    }}
                  />
                </label>
              </div>
              {adForm.imageUrl && (
                <div className="mt-2 h-24 w-32 rounded-xl overflow-hidden border border-slate-200">
                  <img src={adForm.imageUrl} alt="Ad preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Short Description *</label>
              <textarea
                rows={3}
                required
                placeholder="Key features and details..."
                value={adForm.description}
                onChange={(e) => setAdForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm resize-none"
              />
            </div>
            <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow">
              {editingAdId ? 'Save Ad Changes ✅' : 'Add to Marketplace 📢'}
            </button>
          </form>

          <h4 className="font-bold text-slate-900 text-base mb-3 border-t pt-6">Existing Marketplace Ads</h4>
          <div className="space-y-3">
            {ads.map((ad) => (
              <div key={ad.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 gap-2">
                <div>
                  <p className="font-bold text-slate-900 text-sm">{ad.title}</p>
                  <p className="text-xs text-blue-600 font-semibold">
                    {ad.price} · {ad.sellerName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {ad.productUrl && ad.productUrl !== '#' && (
                    <a href={ad.productUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-xs font-bold">
                      Visit ↗
                    </a>
                  )}
                  <button type="button" onClick={() => handleStartEditAd(ad)} className="px-3 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-bold">
                    ✏️ Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAd(ad.id)}
                    className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'portfolio' && role === 'admin' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-slate-900">{editingProjId ? '✏️ Edit Portfolio Project' : 'Add a New Portfolio Project'}</h3>
            {editingProjId && (
              <button
                type="button"
                onClick={handleCancelEditProject}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
              >
                Cancel Edit
              </button>
            )}
          </div>
          {projSuccess && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs font-bold rounded-xl border border-green-200">
              🎉 Portfolio project saved successfully and updated on Home page!
            </div>
          )}
          <form onSubmit={handleAddProject} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Project Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. TeleDoc Nigeria - National Telemedicine Portal"
                value={projForm.title}
                onChange={(e) => setProjForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Category *</label>
                <select
                  value={projForm.category}
                  onChange={(e) => setProjForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                >
                  <option>Health-Tech &amp; Medical Apps</option>
                  <option>Web Design &amp; Development</option>
                  <option>Enterprise Web Systems</option>
                  <option>Advertising &amp; Growth</option>
                  <option>Full-Stack</option>
                  <option>E-Commerce</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Client Name</label>
                <input
                  type="text"
                  placeholder="e.g. Apex Health Systems"
                  value={projForm.client}
                  onChange={(e) => setProjForm((p) => ({ ...p, client: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">🌐 Live Website / App URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://example.com or https://project.vercel.app"
                  value={projForm.liveUrl}
                  onChange={(e) => setProjForm((p) => ({ ...p, liveUrl: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm focus:border-blue-500 focus:outline-none"
                />
                <p className="text-[11px] text-slate-400 mt-1">If provided, visitors will see a &ldquo;🌐 Live Preview ↗&rdquo; button on your website.</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Subtitle / Tagline</label>
                <input
                  type="text"
                  placeholder="e.g. Seamless Healthcare Management"
                  value={projForm.subtitle}
                  onChange={(e) => setProjForm((p) => ({ ...p, subtitle: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 6 Weeks"
                  value={projForm.duration}
                  onChange={(e) => setProjForm((p) => ({ ...p, duration: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Key Impact / Metric</label>
                <input
                  type="text"
                  placeholder="e.g. +310% Online Consultations"
                  value={projForm.metrics}
                  onChange={(e) => setProjForm((p) => ({ ...p, metrics: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Tech Stack Tags (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. React, Next.js, WebRTC, Tailwind, PostgreSQL"
                value={projForm.tags}
                onChange={(e) => setProjForm((p) => ({ ...p, tags: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Project Screenshot / Cover Image (Upload or URL)</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/... or upload below"
                  value={projForm.imageUrl}
                  onChange={(e) => setProjForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  className="flex-1 px-4 py-2.5 rounded-xl border text-sm"
                />
                <label className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap">
                  <span>📁 Upload Screenshot</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (file) {
                        try {
                          const url = await uploadMediaImage(file, 'portfolio', 1000);
                          setProjForm((p) => ({ ...p, imageUrl: url }));
                        } catch (err) {
                          console.error('Upload failed', err);
                        }
                      }
                    }}
                  />
                </label>
              </div>
              {projForm.imageUrl && (
                <div className="mt-2 h-24 w-40 rounded-xl overflow-hidden border border-slate-200">
                  <img src={projForm.imageUrl} alt="Project preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Project Description *</label>
              <textarea
                rows={4}
                required
                placeholder="Describe what we engineered and how it solves the client's problem..."
                value={projForm.description}
                onChange={(e) => setProjForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm resize-none"
              />
            </div>
            <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow">
              {editingProjId ? 'Save Project Changes ✅' : 'Add Project to Agency Portfolio 🚀'}
            </button>
          </form>

          <h4 className="font-bold text-slate-900 text-base mb-3 border-t pt-8">Existing Agency Portfolio Projects ({(portfolio || []).length})</h4>
          <div className="space-y-3">
            {(portfolio || []).map((proj) => (
              <div key={proj.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50 gap-3">
                <div className="flex items-center gap-3">
                  {proj.imageUrl && (
                    <div className="w-14 h-12 rounded-lg overflow-hidden bg-slate-200 flex-shrink-0">
                      <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900 text-sm">{proj.title}</p>
                      <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full">{proj.category}</span>
                    </div>
                    {proj.liveUrl && proj.liveUrl !== '#' ? (
                      <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-0.5 font-medium">
                        <span>🌐 {proj.liveUrl}</span>
                        <span className="text-[10px]">↗</span>
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 mt-0.5 block italic">No live link attached</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center">
                  {proj.liveUrl && proj.liveUrl !== '#' && (
                    <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold">
                      Visit ↗
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleStartEditProject(proj)}
                    className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg text-xs font-bold"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(proj.id)}
                    className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-lg text-xs font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'leads' && role === 'admin' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Submitted Client Inquiries &amp; Leads</h3>
              <p className="text-xs text-slate-500">Leads captured from the &ldquo;Hire Us / Advertise&rdquo; modal</p>
            </div>
            {leads.length > 0 && (
              <button
                onClick={async () => {
                  try {
                    await supabase.from('leads').delete().neq('id', 0);
                  } catch (err) {}
                  localStorage.removeItem('aqmt_leads');
                  setLeads([]);
                }}
                className="px-3 py-1.5 text-xs text-red-600 border border-red-200 rounded-lg hover:bg-red-50 font-semibold"
              >
                Clear All Leads
              </button>
            )}
          </div>

          {leads.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl">
              <div className="text-3xl mb-2">📬</div>
              <p className="text-sm font-semibold text-slate-600">No client inquiries saved yet.</p>
              <p className="text-xs text-slate-400 mt-1">When visitors submit the Hire Us modal form, their details will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {leads.map((lead) => (
                <div key={lead.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 uppercase">{lead.service}</span>
                      <span className="text-xs text-slate-400">{new Date(lead.date).toLocaleDateString()}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      {lead.name} — <span className="text-blue-600 font-mono">{lead.phone}</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {lead.budget ? (
                        <>
                          Budget: <strong>{lead.budget}</strong> ·{' '}
                        </>
                      ) : null}
                      Email: {lead.email || 'N/A'}
                    </p>
                    {lead.details && <p className="text-xs text-slate-600 mt-2 bg-white p-2 rounded border border-slate-100 italic">&ldquo;{lead.details}&rdquo;</p>}
                  </div>
                  <a
                    href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      `Hello ${lead.name}, this is AQMedTech Innovations following up on your ${lead.service} inquiry.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow flex items-center justify-center gap-1 whitespace-nowrap"
                    style={{ background: '#25D366' }}
                  >
                    Reply on WhatsApp →
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
