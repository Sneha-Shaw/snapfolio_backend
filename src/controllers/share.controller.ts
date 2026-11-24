import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { escapeHtml, excerpt } from '../utils/html';
import { AdminUser } from '../models/AdminUser';
import { Profile } from '../models/Profile';
import { Project } from '../models/Project';
import { env } from '../config/env';
import { subscriptionState } from '../utils/subscription';

interface Card {
  title: string;
  description: string;
  image?: string;
  /** The app page people are forwarded to. */
  target: string;
  /** This share page's own URL — the canonical one for crawlers. */
  url: string;
  indexable: boolean;
}

const isAbsolute = (url?: string | null): url is string => !!url && /^https?:\/\//.test(url);

/**
 * A page that carries Open Graph / Twitter card tags for link previews, then
 * forwards people to the app. Crawlers don't run the app's JavaScript, so this
 * is the only place they can learn who the portfolio belongs to. Always 200 +
 * meta refresh rather than a redirect: crawlers follow redirects and would
 * then read the app's generic tags instead of these.
 */
function render(card: Card): string {
  const t = escapeHtml(card.title);
  const d = escapeHtml(card.description);
  const target = escapeHtml(card.target);
  const url = escapeHtml(card.url);
  const image = card.image ? escapeHtml(card.image) : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t}</title>
<meta name="description" content="${d}">
${card.indexable ? '' : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="${target}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Foliocraft">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${url}">
${image ? `<meta property="og:image" content="${image}">\n<meta name="twitter:image" content="${image}">\n` : ''}<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${t}">
<meta name="twitter:description" content="${d}">
<meta http-equiv="refresh" content="0; url=${target}">
<style>body{margin:0;background:#0b0b0d;color:#a1a1ab;font:14px/1.5 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh}a{color:#34d399}</style>
</head>
<body>
<p>Opening <a href="${target}">${t}</a>…</p>
<script>location.replace(${JSON.stringify(card.target)})</script>
</body>
</html>`;
}

export const sharePage = asyncHandler(async (req: Request, res: Response) => {
  const username = String(req.params.username ?? '').toLowerCase();
  const target = `${env.APP_URL}/p/${encodeURIComponent(username)}`;
  const url = `${env.API_URL}/s/${encodeURIComponent(username)}`;

  const user = await AdminUser.findOne({ username, isActive: true });
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  // Private, inactive or unknown: a generic card that says nothing about the account.
  if (!user || !user.portfolioPublic || !subscriptionState(user).active) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(
      render({ title: 'Portfolio on Foliocraft', description: 'This portfolio isn’t public.', target, url, indexable: false })
    );
  }

  const [profile, project] = await Promise.all([
    Profile.findOne({ owner: user._id }),
    Project.findOne({ owner: user._id, published: true, 'thumbnail.url': { $ne: '' } }).sort({ featured: -1, displayOrder: 1 }).select('thumbnail'),
  ]);
  const name = profile?.name || user.name;
  const headline = profile?.headline ?? '';
  const description = excerpt(profile?.bio || profile?.aboutText || (headline ? `${name} — ${headline}` : `${name}’s portfolio`), 200);
  // A project shot makes the best large card; the profile photo is the fallback.
  const shot = project?.thumbnail?.url as string | undefined;
  const photo = profile?.profileImage?.url as string | undefined;
  const image = isAbsolute(shot) ? shot : isAbsolute(photo) ? photo : undefined;

  res.setHeader('Cache-Control', 'public, max-age=300');
  return res.status(200).send(render({ title: headline ? `${name} — ${headline}` : name, description, image, target, url, indexable: true }));
});
