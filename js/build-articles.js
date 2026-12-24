import fs from "fs";
import path from "path";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const SITE_URL = "https://tumusiime.com";
const DEFAULT_IMAGE = `${SITE_URL}/images/Tumu_Siime_OG.jpg`;
const PUBLISH_DIR = path.resolve("./public");
const OUT_DIR = path.join(PUBLISH_DIR, "journal");

const SKIP_ENTRIES = new Set([
  "node_modules",
  ".git",
  ".vercel",
  "public",
  "build-articles.js",
  "package.json",
  "package-lock.json",
  ".gitignore"
]);

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : JSON.parse(fs.readFileSync("./serviceAccountKey.json", "utf8"));

initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

function slugify(text, fallback) {
  const clean = (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 75);
  return clean || fallback;
}

function stripHtml(html) {
  return (html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function escapeAttr(str) {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderArticleHtml({ title, body, imageUrl, dateIso, dateDisplay, description, canonicalUrl }) {
  const safeTitle = escapeAttr(title);
  const safeDesc = escapeAttr(description);
  const safeImg = escapeAttr(imageUrl || DEFAULT_IMAGE);
  const safeUrl = escapeAttr(canonicalUrl);
  const encodedUrl = encodeURIComponent(canonicalUrl);
  const encodedText = encodeURIComponent(`${title} — Tumu Siime`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: [imageUrl || DEFAULT_IMAGE],
    datePublished: dateIso,
    dateModified: dateIso,
    author: { "@type": "Person", name: "Tumu Siime", url: SITE_URL },
    publisher: { "@type": "Organization", name: "Tumu Siime", url: SITE_URL },
    mainEntityOfPage: canonicalUrl
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle} — Tumu Siime</title>
  <link rel="icon" type="image/x-icon" href="../images/favicon.ico" />
  <link rel="canonical" href="${safeUrl}" />
  <meta name="description" content="${safeDesc}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:image" content="${safeImg}" />
  <meta property="og:url" content="${safeUrl}" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap" rel="stylesheet" />
  <style>
    :root { --bg:#f6f4ef; --ink:#141413; --muted:#5c5a54; --line:#d9d5cb; --accent:#7c2d12; --serif:'Newsreader',Georgia,serif; --sans:'DM Sans',-apple-system,sans-serif; }
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:var(--sans);background:var(--bg);color:var(--ink);line-height:1.75;font-size:16px;}
    a{color:var(--accent);text-decoration:none;border-bottom:1px solid rgba(124,45,18,0.3);}
    .topbar{border-bottom:1px solid var(--line);}
    .topbar-inner{max-width:960px;margin:0 auto;padding:0 24px;height:68px;display:flex;align-items:center;justify-content:space-between;}
    .wordmark{font-family:var(--serif);font-size:1.3rem;font-weight:500;color:var(--ink);border:0;}
    .back{font-size:0.88rem;color:var(--muted);border:0;}
    article{max-width:720px;margin:0 auto;padding:clamp(36px,6vw,68px) 24px 60px;}
    .meta{font-size:0.78rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--accent);font-weight:600;display:block;margin-bottom:14px;}
    h1{font-family:var(--serif);font-size:clamp(1.75rem,3.8vw,2.75rem);font-weight:400;line-height:1.15;letter-spacing:-0.025em;margin-bottom:28px;}
    .featured-img{width:100%;height:auto;display:block;margin-bottom:34px;}
    .body-content p{margin-bottom:20px;color:#2b2a27;}
    .body-content h3{font-family:var(--serif);font-size:clamp(1.25rem,2vw,1.55rem);font-weight:500;margin:34px 0 12px;}
    .body-content ul,.body-content ol{margin:0 0 22px 20px;}
    .body-content blockquote{font-family:var(--serif);font-style:italic;font-size:1.2rem;border-left:2px solid var(--accent);padding:4px 0 4px 22px;margin:28px 0;}
    .share{margin-top:44px;padding-top:22px;border-top:1px solid var(--line);display:flex;gap:20px;flex-wrap:wrap;font-size:0.88rem;}
    .share a{color:var(--ink);border-bottom-color:var(--line);}
    footer{max-width:720px;margin:0 auto;padding:24px 24px 48px;border-top:1px solid var(--line);font-size:0.82rem;color:var(--muted);}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a href="../index.html" class="wordmark">Tumu Siime</a>
      <a href="../news.html" class="back">&larr; All entries</a>
    </div>
  </header>
  <article>
    <time class="meta" datetime="${dateIso}">${dateDisplay}</time>
    <h1>${safeTitle}</h1>
    ${imageUrl ? `<img src="${safeImg}" alt="${safeTitle}" class="featured-img" />` : ""}
    <div class="body-content">${body}</div>
    <div class="share">
      <span>Share:</span>
      <a href="https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href="https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}" target="_blank" rel="noopener noreferrer">X / Twitter</a>
      <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    </div>
  </article>
  <footer>&copy; 2026 Tumu Siime</footer>
</body>
</html>`;
}

function copySiteFilesToPublishDir() {
  fs.rmSync(PUBLISH_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const entry of fs.readdirSync(".")) {
    if (SKIP_ENTRIES.has(entry) || entry.endsWith(".json")) continue;
    fs.cpSync(entry, path.join(PUBLISH_DIR, entry), { recursive: true });
  }
}

async function build() {
  copySiteFilesToPublishDir();

  const snapshot = await db.collection("news").orderBy("createdAt", "desc").get();
  const usedSlugs = new Set();
  const generated = [];

  snapshot.forEach((doc) => {
    const data = doc.data();
    if (data.published === false) return;

    const title = data.Title || "Untitled";
    const body = data.body || "";
    const imageUrl = data.imageUrl || DEFAULT_IMAGE;
    let slug = data.slug || slugify(title, doc.id);
    if (usedSlugs.has(slug)) slug = `${slug}-${doc.id.slice(0, 6)}`;
    usedSlugs.add(slug);

    const createdDate = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
    const dateIso = createdDate.toISOString();
    const dateDisplay = createdDate.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const plain = stripHtml(body);
    const description = plain.length > 158 ? plain.slice(0, 155) + "..." : plain;
    const canonicalUrl = `${SITE_URL}/journal/${slug}.html`;

    fs.writeFileSync(
      path.join(OUT_DIR, `${slug}.html`),
      renderArticleHtml({ title, body, imageUrl, dateIso, dateDisplay, description, canonicalUrl }),
      "utf8"
    );
    generated.push({ slug, lastmod: dateIso.split("T")[0] });
  });

  const today = new Date().toISOString().split("T")[0];
  const urls = [
    `${SITE_URL}/`,
    `${SITE_URL}/news.html`,
    `${SITE_URL}/TheRightPeopleToMeetPodcast.html`,
    ...generated.map((g) => `${SITE_URL}/journal/${g.slug}.html`)
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((loc) => `  <url><loc>${loc}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(PUBLISH_DIR, "sitemap.xml"), sitemapXml, "utf8");
  console.log(`Built ${generated.length} article pages + public/sitemap.xml`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});