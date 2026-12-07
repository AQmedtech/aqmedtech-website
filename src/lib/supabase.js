import { createClient } from '@supabase/supabase-js';
import { compressImageFile, compressImageToBlob } from '../data/seedData';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://zrjdorsiftyqyhqwpqql.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_TICqiQ8kg2o4KmcZ2NtqbQ_kPzKBgMx';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export function getClientToken() {
  try {
    let token = localStorage.getItem('aqmt_client_token');
    if (!token) {
      token = 'client_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem('aqmt_client_token', token);
    }
    return token;
  } catch (e) {
    return 'anon_client';
  }
}

export async function uploadMediaImage(file, folder = 'uploads', maxWidth = 1000) {
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData?.session) {
      return await compressImageFile(file, maxWidth, 0.78);
    }

    const blob = await compressImageToBlob(file, maxWidth, 0.78);
    const mimeType = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/webp';
    const ext = mimeType === 'image/jpeg' ? 'jpg' : mimeType === 'image/png' ? 'png' : 'webp';
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage.from('media').upload(filePath, blob, {
      contentType: mimeType,
      upsert: false,
    });
    if (error) {
      console.error('Supabase Storage upload error:', error);
      return await compressImageFile(file, maxWidth, 0.78);
    }
    const { data: pub } = supabase.storage.from('media').getPublicUrl(filePath);
    return pub?.publicUrl || (await compressImageFile(file, maxWidth, 0.78));
  } catch (e) {
    console.error('uploadMediaImage fallback:', e);
    return await compressImageFile(file, maxWidth, 0.78);
  }
}

export const mapPortfolioFromDb = (row) => ({
  id: row.id,
  title: row.title,
  subtitle: row.subtitle || '',
  category: row.category,
  client: row.client || '',
  duration: row.duration || '',
  metrics: row.metrics || '',
  techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
  description: row.description,
  imageUrl: row.image_url,
  liveUrl: row.live_url || '',
  featured: row.featured,
  year: row.year,
});

export const mapAdFromDb = (row) => ({
  id: row.id,
  title: row.title,
  price: row.price,
  priceUSD: row.price_usd || '',
  category: row.category,
  location: row.location || '',
  duration: row.duration || '',
  description: row.description,
  sellerName: row.seller_name,
  sellerWhatsapp: row.seller_whatsapp,
  imageUrl: row.image_url,
  productUrl: row.product_url || '',
  featured: row.featured,
});

export const mapContributorFromDb = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  pillar: row.pillar,
  roleName: row.role_name,
  credentials: row.credentials,
  licenseOrLink: row.license_or_link,
  bio: row.bio,
  status: row.status,
  date: row.created_at ? new Date(row.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent',
});

export const mapArticleFromDb = (row, comments = [], engagement = []) => {
  const extraViews = engagement.filter((e) => e.article_id === row.id && e.kind === 'view').length;
  const extraLikes = engagement.filter((e) => e.article_id === row.id && e.kind === 'like').length;
  const articleComments = comments
    .filter((c) => c.article_id === row.id)
    .map((c) => ({
      id: c.id,
      name: c.name,
      text: c.text,
      date: c.created_at ? new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent',
      authorReply: c.author_reply || null,
    }));

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    authorName: row.author_name,
    authorCredential: row.author_credential,
    authorRole: row.author_role,
    authorBio: row.author_bio || '',
    authorLinkedin: row.author_linkedin || '',
    status: row.status,
    views: (row.views || 0) + extraViews,
    likes: (row.likes || 0) + extraLikes,
    readTime: row.read_time || '5 min',
    date: row.published_date || 'Recent',
    coverImage: row.cover_image,
    content: row.content,
    comments: articleComments,
  };
};
