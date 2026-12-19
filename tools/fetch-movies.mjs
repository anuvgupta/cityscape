#!/usr/bin/env node
// Builds movies.json + posters/ for the screensaver from a Jellyfin server.
//
//   JELLYFIN_URL=http://192.168.4.158:8096 JELLYFIN_API_KEY=xxxx node tools/fetch-movies.mjs
//
// Optional env:
//   JELLYFIN_USERS   comma-separated user names to count (default: every user)
//   MAX_FAVORITES    default 40      MAX_WATCHLIST   default 40
//   MIN_RATING       default 7.2     (community rating floor for "good, not watched yet")
//   POSTER_HEIGHT    default 600
//
// "favorite"  = marked favorite by any counted user; topped up with the most re-watched movies
//               if there are fewer than 12 favorites.
// "watchlist" = no counted user has played it, ranked by community + critic rating.
// Needs Node 18+ (global fetch). No dependencies. The API key never reaches the browser.
import { mkdir, writeFile, readdir, unlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const URL_BASE = (process.env.JELLYFIN_URL || '').replace(/\/+$/, '');
const KEY = process.env.JELLYFIN_API_KEY || '';
if (!URL_BASE || !KEY) {
  console.error('Set JELLYFIN_URL and JELLYFIN_API_KEY (Jellyfin dashboard → API Keys).');
  process.exit(1);
}
const num = (v, d) => (isFinite(+v) && v !== undefined && v !== '' ? +v : d);
const MAX_FAV = num(process.env.MAX_FAVORITES, 40);
const MAX_WATCH = num(process.env.MAX_WATCHLIST, 40);
const MIN_RATING = num(process.env.MIN_RATING, 7.2);
const POSTER_H = num(process.env.POSTER_HEIGHT, 600);
const ONLY_USERS = (process.env.JELLYFIN_USERS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

const headers = { Authorization: `MediaBrowser Token="${KEY}"`, Accept: 'application/json' };
async function api(path) {
  const r = await fetch(URL_BASE + path, { headers });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText} for ${path}`);
  return r.json();
}

let users = await api('/Users');
if (ONLY_USERS.length) users = users.filter((u) => ONLY_USERS.includes(String(u.Name).toLowerCase()));
if (!users.length) { console.error('No matching Jellyfin users.'); process.exit(1); }
console.log(`Users: ${users.map((u) => u.Name).join(', ')}`);

const movies = new Map();
for (const u of users) {
  const q = new URLSearchParams({
    userId: u.Id, IncludeItemTypes: 'Movie', Recursive: 'true', EnableUserData: 'true',
    Fields: 'CommunityRating,CriticRating,ProductionYear,Genres,ProviderIds', EnableImageTypes: 'Primary',
  });
  const res = await api('/Items?' + q);
  for (const it of res.Items || []) {
    if (!it.ImageTags || !it.ImageTags.Primary) continue;
    // the same film can sit in several libraries: merge on TMDB / IMDb id, else title + year
    const p = it.ProviderIds || {};
    const key = p.Tmdb ? 'tmdb:' + p.Tmdb : p.Imdb ? 'imdb:' + p.Imdb : `${it.Name}|${it.ProductionYear || ''}`;
    let m = movies.get(key);
    if (!m) {
      m = { id: it.Id, title: it.Name, year: it.ProductionYear || null, rating: it.CommunityRating || 0,
        critic: it.CriticRating || 0, genres: (it.Genres || []).slice(0, 3), favs: 0, plays: 0, played: false };
      movies.set(key, m);
    }
    const d = it.UserData || {};
    if (d.IsFavorite) m.favs++;
    if (d.Played || d.PlayCount > 0) m.played = true;
    m.plays += d.PlayCount || 0;
  }
}
const all = [...movies.values()];
console.log(`Movies: ${all.length}`);

let favorites = all.filter((m) => m.favs > 0).sort((a, b) => b.favs - a.favs || b.plays - a.plays || b.rating - a.rating);
if (favorites.length < 12) {
  const rewatched = all.filter((m) => !m.favs && m.plays >= 2).sort((a, b) => b.plays - a.plays || b.rating - a.rating);
  favorites = favorites.concat(rewatched.slice(0, 12 - favorites.length));
}
favorites = favorites.slice(0, MAX_FAV);
const score = (m) => m.rating + (m.critic ? (m.critic / 10 - 7) * 0.25 : 0);
const watchlist = all.filter((m) => !m.played && !m.favs && m.rating >= MIN_RATING).sort((a, b) => score(b) - score(a)).slice(0, MAX_WATCH);
console.log(`Favorites: ${favorites.length}, good and unwatched: ${watchlist.length}`);

const postersDir = join(ROOT, 'posters');
await mkdir(postersDir, { recursive: true });
const out = [];
for (const [kind, list] of [['favorite', favorites], ['watchlist', watchlist]]) {
  for (const m of list) {
    const file = `${m.id}.jpg`;
    const r = await fetch(`${URL_BASE}/Items/${m.id}/Images/Primary?maxHeight=${POSTER_H}&quality=85&format=Jpg`, { headers });
    if (!r.ok) { console.warn(`  no poster for ${m.title} (${r.status})`); continue; }
    await writeFile(join(postersDir, file), Buffer.from(await r.arrayBuffer()));
    out.push({ id: m.id, title: m.title, year: m.year, kind, rating: m.rating ? Math.round(m.rating * 10) / 10 : null, genres: m.genres, poster: `posters/${file}` });
  }
}
// drop posters that are no longer referenced
const keep = new Set(out.map((m) => m.poster.split('/')[1]));
for (const f of await readdir(postersDir)) if (f.endsWith('.jpg') && !keep.has(f)) await unlink(join(postersDir, f));

await writeFile(join(ROOT, 'movies.json'), JSON.stringify({ generated: new Date().toISOString(), movies: out }, null, 1));
console.log(`Wrote movies.json (${out.length} movies) and posters/`);
