function decodeHtml(str) {
  return String(str ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html) {
  return decodeHtml(String(html ?? '').replace(/<[^>]+>/g, ' '));
}

export function parseMaxrollHtml(html, classes) {
  const ascLookup = new Map();
  const classLookup = new Map();
  for (const cls of classes ?? []) {
    classLookup.set(cls.slug, cls);
    for (const asc of cls.ascendancies ?? []) {
      ascLookup.set(asc.slug, { classSlug: cls.slug, ascendancy: asc.name });
    }
  }

  const rows = String(html ?? '').split(/(?=<div[^>]+role="row"[^>]+class="_BuildTableRow_)/);
  const guides = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const linkMatch = /href="(\/poe2\/build-guides\/[^"]+)"/.exec(row);
    if (!linkMatch) continue;
    const url = `https://maxroll.gg${linkMatch[1]}`;

    const titleMatch = /class="_BuildTableRow__title_[^"]*">([\s\S]*?)<\/span>/.exec(row);
    const ariaMatch = /aria-label="([^"]+)"/.exec(row);
    const title = decodeHtml(titleMatch ? stripTags(titleMatch[1]) : ariaMatch?.[1] ?? '');
    if (!title) continue;

    const iconMatch = /\/ascendancy\/([a-z0-9-]+)\.webp/i.exec(row);
    const iconSlug = iconMatch ? iconMatch[1].toLowerCase() : null;

    let classSlug = null;
    let ascendancy = null;
    if (iconSlug && ascLookup.has(iconSlug)) {
      ({ classSlug, ascendancy } = ascLookup.get(iconSlug));
    } else if (iconSlug && classLookup.has(iconSlug)) {
      classSlug = iconSlug;
      const cls = classLookup.get(iconSlug);
      const lowerTitle = title.toLowerCase();
      const matchedAsc = (cls.ascendancies ?? []).find((a) =>
        lowerTitle.includes(a.name.toLowerCase()),
      );
      if (matchedAsc) ascendancy = matchedAsc.name;
    }

    const subtitleMatch = /class="_BuildTableRow__subtitle_[^"]*">([\s\S]*?)<\/span>/.exec(row);
    const author = subtitleMatch ? stripTags(subtitleMatch[1]) : '';

    const tagMatches = [...row.matchAll(/class="_BuildTableTag_[^"]*">([\s\S]*?)<\/span>/g)].map((m) =>
      stripTags(m[1]),
    );
    let patch = '';
    const tags = [];
    for (const tag of tagMatches) {
      if (!patch && (/\b1\.0\b/.test(tag) || /^\d+\.\d+/.test(tag) || /Conquerors of Wraeclast/i.test(tag))) {
        patch = tag;
      } else if (tag) {
        tags.push(tag);
      }
    }
    const isCurrent10 = /\b1\.0\b/.test(patch) || /Conquerors of Wraeclast/i.test(patch);

    const dateMatch = /class="_BuildTableRow__date_[^"]*">([\s\S]*?)<\/div>/.exec(row);
    const updated = dateMatch ? stripTags(dateMatch[1]).replace(/^Updated\s*/i, '').trim() : '';

    guides.push({
      title,
      url,
      classSlug,
      ascendancy,
      patch,
      isCurrent10,
      tags,
      author,
      updated,
    });
  }

  return guides;
}

export function parseNinjaState(indexState, buildIndexState, leagueUrl = 'conquerorsofwraeclast') {
  const leagues = buildIndexState?.leagueBuilds ?? [];
  const chosen =
    leagues.find((l) => l.leagueUrl === leagueUrl) ??
    leagues.find((l) => !l.hardcore && l.category === 0 && l.status === 0) ??
    leagues[0] ??
    null;

  const indexedEntry = (indexState?.buildLeagues ?? []).find((l) => l.url === (chosen?.leagueUrl ?? leagueUrl));

  return {
    leagueName: chosen?.leagueName ?? indexedEntry?.name ?? 'Conquerors of Wraeclast',
    leagueUrl: chosen?.leagueUrl ?? leagueUrl,
    totalBuilds: chosen?.total ?? 0,
    topAscendancies: (chosen?.statistics ?? []).map((s) => ({
      name: s.class,
      percentage: Number((s.percentage ?? 0).toFixed(2)),
      trend: s.trend ?? 0,
    })),
  };
}
