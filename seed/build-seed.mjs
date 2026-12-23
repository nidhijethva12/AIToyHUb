// Builds seed/seed.ndjson from the demo's sample content (seed/sample-data.js)
// so it can be imported into a Sanity dataset for local testing.
//
// The sample text is placeholder copy: it mentions real brands and made-up
// test results. Import it into the "development" dataset only, never into
// "production". See seed/README.md.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sandbox = {};
new Function("window", readFileSync(join(here, "sample-data.js"), "utf8"))(sandbox);
const D = sandbox.DATA;

let n = 0;
const key = () => `k${(n++).toString(36)}`;
const image = (name, alt) => ({
  _type: "mainImage",
  _sanityAsset: `image@${pathToFileURL(join(here, "images", `${name}.jpg`)).href}`,
  alt,
  credit: "Unsplash (sample photo)",
  creditUrl: "https://unsplash.com",
});

// Publish dates relative to the import day, so sample dates are recent and consistent.
const daysAgo = (n) => {
  const d = new Date(Date.now() - n * 864e5);
  d.setUTCHours(9, 0, 0, 0);
  return d.toISOString();
};

// Real background sources on children’s privacy and toy safety (sample content).
const SOURCES = [
  { _type: "source", _key: "s1", title: "Children’s Online Privacy Protection Rule (COPPA)", url: "https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa", publisher: "US Federal Trade Commission" },
  { _type: "source", _key: "s2", title: "Toy safety business guidance", url: "https://www.cpsc.gov/Business--Manufacturing/Business-Education/Toy-Safety", publisher: "US Consumer Product Safety Commission" },
];
const CREDITS = [{ _type: "imageCredit", _key: "c1", label: "Main image", creditText: "Unsplash (sample photo)", url: "https://unsplash.com" }];
const block = (style, text) => ({ _type: "block", _key: key(), style, markDefs: [], children: [{ _type: "span", _key: key(), text, marks: [] }] });
const ref = (id) => ({ _type: "reference", _ref: id, _key: key() });
const slug = (s) => ({ _type: "slug", current: s });
const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const docs = [];

docs.push({
  _id: "siteSettings",
  _type: "siteSettings",
  siteName: "AIToyHub",
  tagline: "AI toy reviews and news for parents",
  description: "Independent, research-based reviews of AI toys for kids.",
  disclosure: "Some links are affiliate links. If you buy through them we may earn a commission, at no cost to you.",
});

for (const [k, a] of Object.entries(D.authors)) {
  docs.push({ _id: `author-${k}`, _type: "author", name: a.name, slug: slug(slugify(a.name)), role: a.role, bio: a.bio });
}

for (const c of D.cats) {
  docs.push({ _id: `category-${c.id}`, _type: "category", title: c.title, slug: slug(c.id), description: c.desc });
}

D.posts.forEach((p, i) => {
  const body = [];
  p.secs.forEach(([h, t], j) => {
    body.push(block("h2", h), block("normal", t));
    if (j === 1 && p.tip) body.push({ _type: "tip", _key: key(), title: "Parent tip", text: p.tip });
  });
  docs.push({
    _id: `post-${p.slug}`,
    _type: "post",
    title: p.title,
    slug: slug(p.slug),
    author: { _type: "reference", _ref: `author-${p.author}` },
    categories: [ref(`category-${p.cat}`)],
    label: p.tag,
    ageGroup: p.age,
    mainImage: image(p.img, p.title),
    excerpt: p.excerpt,
    takeaways: p.take,
    body,
    featured: i === 0,
    publishedAt: daysAgo(i * 2 + 1),
    sources: p.cat === "news" ? [] : SOURCES,
    imageCredits: CREDITS,
    faqs: p.cat === "safety" ? D.faqs.slice(1, 3).map(([q, a]) => ({ _type: "faqItem", _key: key(), question: q, answer: a })) : [],
  });
});

D.products.forEach((r, i) => {
  docs.push({
    _id: `review-${r.id}`,
    _type: "review",
    title: r.name,
    slug: slug(`${slugify(r.name)}-review`),
    brand: r.brand,
    author: { _type: "reference", _ref: `author-${r.author}` },
    ageGroup: r.age,
    ageRange: r.fits,
    toyType: r.type,
    price: r.price,
    mainImage: image(r.img, `${r.name} on a plain background`),
    verdict: r.verdict,
    bestFor: r.best,
    skipIf: r.skip,
    scores: { safety: r.p[0], privacy: r.p[1], education: r.p[2], ageFit: r.p[3], value: r.p[4] },
    pros: r.pros,
    cons: r.cons,
    specs: Object.entries(r.specs).map(([label, value]) => ({ _type: "spec", _key: key(), label, value })),
    usingAtHome: r.use,
    safetyPrivacy: r.safe,
    learningValue: r.learn,
    featured: i === 0,
    publishedAt: daysAgo(i * 3 + 2),
    sources: SOURCES,
    imageCredits: CREDITS,
    faqs: D.faqs.slice(1, 3).map(([q, a]) => ({ _type: "faqItem", _key: key(), question: q, answer: a })),
  });
});

for (const b of D.bests) {
  docs.push({
    _id: `best-${b.id}`,
    _type: "bestList",
    title: b.title,
    slug: slug(b.id),
    description: b.desc,
    mainImage: image(b.img, b.title),
    picks: b.picks.map((id) => ref(`review-${id}`)),
    publishedAt: daysAgo(12),
    imageCredits: CREDITS,
  });
}

for (const v of D.versus) {
  docs.push({
    _id: `comparison-${v.id}`,
    _type: "comparison",
    reviewA: { _type: "reference", _ref: `review-${v.a}` },
    reviewB: { _type: "reference", _ref: `review-${v.b}` },
    slug: slug(v.id),
    verdict: v.note,
    publishedAt: daysAgo(9),
  });
}

// One scheduled post, a few days in the future, to test scheduling.
const future = new Date(Date.now() + 3 * 864e5);
future.setUTCHours(9, 0, 0, 0);
docs.push({
  _id: "post-scheduled-example",
  _type: "post",
  title: "Scheduled example: this post goes live in three days",
  slug: slug("scheduled-example"),
  author: { _type: "reference", _ref: "author-dk" },
  categories: [ref("category-news")],
  mainImage: image("p14", "A learning robot on a white table"),
  excerpt: "This sample post has a publish date in the future, so it should not appear on the site until then.",
  body: [block("normal", "If you can read this on the public site before its publish date, scheduling is not working.")],
  publishedAt: future.toISOString(),
});

writeFileSync(join(here, "seed.ndjson"), docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log(`Wrote ${docs.length} documents to seed/seed.ndjson`);
