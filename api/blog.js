const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const setMeta = (html, selector, tag) => {
  const re = new RegExp('<meta[^>]*' + selector + '[^>]*>', 'i');
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', tag + '</head>');
};
const setProperty = (html, property, content) => {
  const tag = '<meta property="' + property + '" content="' + escapeHtml(content) + '">';
  const re = new RegExp("<meta[^>]*property=[\"']" + property + "[\"'][^>]*>", 'i');
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', tag + '</head>');
};
export default async function handler(req, res) {
  const slug = String(req.query.slug || '').trim();
  if (!slug || slug.length > 180) return res.status(400).send('Invalid article URL');
  const origin = (req.headers['x-forwarded-proto'] || 'https') + '://' + req.headers.host;
  try {
    const pageResponse = await fetch(origin + '/');
    if (!pageResponse.ok) throw new Error('Could not load application shell: HTTP ' + pageResponse.status);
    let html = await pageResponse.text();
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const anonKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !anonKey) throw new Error('Public database configuration is missing');
    const query = new URLSearchParams({
      select: 'title,slug,excerpt,content,cover_image_url,published_at,seo_title,seo_description',
      slug: 'eq.' + slug,
      status: 'eq.published',
      published_at: 'lte.' + new Date().toISOString(),
      limit: '1'
    });
    const articleResponse = await fetch(supabaseUrl.replace(/\/$/, '') + '/rest/v1/blog_posts?' + query.toString(), {
      headers: { apikey: anonKey, Authorization: 'Bearer ' + anonKey }
    });
    if (!articleResponse.ok) {
      const detail = (await articleResponse.text()).slice(0, 500);
      throw new Error('Supabase article query failed: HTTP ' + articleResponse.status + ' ' + detail);
    }
    const rows = await articleResponse.json();
    if (!rows.length) return res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8').send(html);
    const article = rows[0];
    const title = article.seo_title || article.title;
    const description = (article.seo_description || article.excerpt || String(article.content || '').slice(0, 155)).replace(/\s+/g, ' ').trim();
    const canonical = origin + '/magazine/' + encodeURIComponent(article.slug);
    html = html.replace(/<title[^>]*>[\s\S]*?<\/title>/i, '<title>' + escapeHtml(title) + '</title>');
    html = setMeta(html, "name=[\"']description[\"']", '<meta name="description" content="' + escapeHtml(description) + '">');
    html = setProperty(html, 'og:title', title);
    html = setProperty(html, 'og:description', description);
    html = setProperty(html, 'og:type', 'article');
    html = setProperty(html, 'og:url', canonical);
    html = setProperty(html, 'og:image', article.cover_image_url || '');
    html = setProperty(html, 'twitter:card', article.cover_image_url ? 'summary_large_image' : 'summary');
    html = setProperty(html, 'twitter:title', title);
    html = setProperty(html, 'twitter:description', description);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send(html);
  } catch (error) {
    console.error('Article metadata rendering failed:', error);
    return res.status(503).setHeader('Content-Type', 'text/plain; charset=utf-8').send('Article preview is temporarily unavailable.');
  }
}