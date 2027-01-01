export interface CityEntry {
  city: string;
  region: string;
  /** Alternate official/legacy names and common spellings/typos (lowercase). */
  aliases: string[];
  /**
   * Common alternate spelling that a hotel manager might have saved in the
   * database (tried automatically only if the primary search returns 0 results).
   */
  dbAlternates?: string[];
}

export const KNOWN_CITIES: CityEntry[] = [
  {
    city: 'Goa',
    region: 'West Coast',
    aliases: ['goaa', 'panaji', 'panjim', 'north goa', 'south goa', 'calangute', 'baga', 'palolem'],
  },
  {
    city: 'Mumbai',
    region: 'Maharashtra',
    aliases: ['bombay', 'mumbay', 'mubai', 'mumbie', 'bom'],
    dbAlternates: ['Bombay'],
  },
  {
    city: 'Jaipur',
    region: 'Rajasthan',
    aliases: ['jaipr', 'jypur', 'pink city', 'jaiur'],
  },
  {
    city: 'Bengaluru',
    region: 'Karnataka',
    aliases: ['bangalore', 'bangaluru', 'bengalore', 'banglore', 'bengalooru', 'bengluru', 'blr'],
    dbAlternates: ['Bangalore'],
  },
  {
    city: 'New Delhi',
    region: 'Delhi NCR',
    aliases: ['delhi', 'deli', 'dilli', 'new deli', 'ndls', 'ncr', 'delhi ncr'],
    dbAlternates: ['Delhi'],
  },
  {
    city: 'Varanasi',
    region: 'Uttar Pradesh',
    aliases: ['varansi', 'vanarasi', 'varanashi', 'banaras', 'benaras', 'kashi'],
    dbAlternates: ['Banaras'],
  },
  {
    city: 'Agra',
    region: 'Uttar Pradesh',
    aliases: ['taj mahal', 'tajmahal', 'agera'],
  },
  {
    city: 'Udaipur',
    region: 'Rajasthan',
    aliases: ['udaipr', 'udaypur', 'udiapur'],
  },
  {
    city: 'Jaisalmer',
    region: 'Rajasthan',
    aliases: ['jaisalmr', 'jaiselmer', 'jasialmer'],
  },
  {
    city: 'Gaya',
    region: 'Bodh Gaya, Bihar',
    aliases: ['bodh gaya', 'bodhgaya', 'bihar gaya', 'gya'],
    dbAlternates: ['Bodh Gaya'],
  },
  {
    city: 'Leh',
    region: 'Ladakh',
    aliases: ['ladakh', 'leh ladakh', 'laddakh', 'leh-ladakh'],
    dbAlternates: ['Ladakh'],
  },
  {
    city: 'Shimla',
    region: 'Himachal Pradesh',
    aliases: ['simla', 'shimala', 'shimlaa'],
    dbAlternates: ['Simla'],
  },
  {
    city: 'Manali',
    region: 'Himachal Pradesh',
    aliases: ['manli', 'manalli', 'kullu manali'],
  },
  {
    city: 'Rishikesh',
    region: 'Uttarakhand',
    aliases: ['rshikesh', 'rishiksh', 'rishikes'],
  },
  {
    city: 'Munnar',
    region: 'Kerala',
    aliases: ['munar', 'munnar kerala'],
  },
  {
    city: 'Alappuzha',
    region: 'Kerala Backwaters',
    aliases: ['alleppey', 'aleppey', 'allepy', 'alappuza', 'alapuzha'],
    dbAlternates: ['Alleppey'],
  },
  {
    city: 'Hampi',
    region: 'Karnataka',
    aliases: ['hampii', 'hampy'],
  },
  {
    city: 'Coorg',
    region: 'Karnataka',
    aliases: ['kodagu', 'madikeri', 'coorgg', 'koorg'],
    dbAlternates: ['Kodagu'],
  },
  {
    city: 'Darjeeling',
    region: 'West Bengal',
    aliases: ['darjiling', 'darjeling', 'darjelling'],
  },
  {
    city: 'Ooty',
    region: 'Tamil Nadu',
    aliases: ['ootacamund', 'udhagamandalam', 'ootie', 'oty'],
  },
  {
    city: 'Port Blair',
    region: 'Andaman & Nicobar',
    aliases: ['andaman', 'andamans', 'andaman and nicobar', 'portblair'],
    dbAlternates: ['Andaman'],
  },
  {
    city: 'Kolkata',
    region: 'West Bengal',
    aliases: ['calcutta', 'kolkatta', 'kolkatha'],
    dbAlternates: ['Calcutta'],
  },
  {
    city: 'Chennai',
    region: 'Tamil Nadu',
    aliases: ['madras', 'chenai', 'chennaii'],
    dbAlternates: ['Madras'],
  },
  {
    city: 'Hyderabad',
    region: 'Telangana',
    aliases: ['hyderbad', 'hydrabad', 'hyd'],
  },
  {
    city: 'Pune',
    region: 'Maharashtra',
    aliases: ['poona', 'punee'],
  },
  {
    city: 'Kochi',
    region: 'Kerala',
    aliases: ['cochin', 'ernakulam', 'kocchii'],
    dbAlternates: ['Cochin'],
  },
  {
    city: 'Mysuru',
    region: 'Karnataka',
    aliases: ['mysore', 'mysur'],
    dbAlternates: ['Mysore'],
  },
  {
    city: 'Amritsar',
    region: 'Punjab',
    aliases: ['amritser', 'amritsr'],
  },
  {
    city: 'Nainital',
    region: 'Uttarakhand',
    aliases: ['nanital', 'nainitaal'],
  },
  {
    city: 'Lonavala',
    region: 'Maharashtra',
    aliases: ['lonavla', 'lonawala'],
  },
  {
    city: 'Pondicherry',
    region: 'Puducherry',
    aliases: ['puducherry', 'pondy', 'pondichery'],
    dbAlternates: ['Puducherry'],
  },
];

function cleanQuery(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

function toTitleCase(input: string): string {
  return input
    .toLowerCase()
    .replace(/\b([a-z])/g, (char) => char.toUpperCase());
}

/**
 * Standard Levenshtein edit distance for lightweight typo tolerance.
 */
function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function maxFuzzyDistance(length: number): number {
  if (length <= 2) return 0;
  if (length <= 4) return 1;
  return 2;
}

export interface CitySuggestionMatch extends CityEntry {
  /** Human-friendly hint when matched via an alias (e.g. "Bangalore" -> Bengaluru). */
  matchedAlias?: string;
}

/**
 * Returns ranked city suggestions handling case differences, alternate names
 * (Bangalore/Bengaluru, Bombay/Mumbai, Alleppey/Alappuzha), and typos.
 */
export function getCitySuggestions(
  rawQuery: string,
  limit = 7,
): CitySuggestionMatch[] {
  const query = cleanQuery(rawQuery).toLowerCase();
  if (!query) {
    return KNOWN_CITIES.slice(0, limit);
  }

  const scored: { entry: CitySuggestionMatch; score: number }[] = [];

  for (const entry of KNOWN_CITIES) {
    const cityLower = entry.city.toLowerCase();
    const regionLower = entry.region.toLowerCase();
    let bestScore = Infinity;
    let matchedAlias: string | undefined;

    if (cityLower === query) {
      bestScore = 0;
    } else if (cityLower.startsWith(query)) {
      bestScore = 10;
    } else if (cityLower.includes(query)) {
      bestScore = 30;
    }

    for (const alias of entry.aliases) {
      if (alias === query && bestScore > 2) {
        bestScore = 2;
        matchedAlias = toTitleCase(alias);
      } else if (alias.startsWith(query) && bestScore > 14) {
        bestScore = 14;
        matchedAlias = toTitleCase(alias);
      } else if (alias.includes(query) && bestScore > 34) {
        bestScore = 34;
        matchedAlias = toTitleCase(alias);
      }
    }

    if (bestScore === Infinity && regionLower.includes(query)) {
      bestScore = 50;
    }

    // Fuzzy typo matching when no exact/prefix/substring match was found
    if (bestScore === Infinity) {
      const distLimit = maxFuzzyDistance(query.length);
      if (distLimit > 0) {
        const cityDist = editDistance(query, cityLower);
        if (cityDist <= distLimit) {
          bestScore = 60 + cityDist;
        }
        for (const alias of entry.aliases) {
          const aliasDist = editDistance(query, alias);
          if (aliasDist <= distLimit && 65 + aliasDist < bestScore) {
            bestScore = 65 + aliasDist;
            matchedAlias = toTitleCase(alias);
          }
        }
      }
    }

    if (bestScore < Infinity) {
      scored.push({
        entry: matchedAlias ? { ...entry, matchedAlias } : entry,
        score: bestScore,
      });
    }
  }

  return scored
    .sort((a, b) => a.score - b.score || a.entry.city.localeCompare(b.entry.city))
    .slice(0, limit)
    .map((item) => item.entry);
}

/**
 * Normalizes user-typed city names for backend search:
 * - "goa" / "GOA" -> "Goa"
 * - "bangalore" / "Bangaluru" / "banglore" -> "Bengaluru"
 * - "varansi" -> "Varanasi"
 * - "simla" -> "Shimla"
 * - Unknown cities -> trimmed Title Case (so manager-added cities still work)
 */
export function normalizeCityName(rawCity: string): string {
  const cleaned = cleanQuery(rawCity);
  if (!cleaned) {
    return '';
  }

  const lower = cleaned.toLowerCase();

  // 1. Exact canonical or alias match
  for (const entry of KNOWN_CITIES) {
    if (entry.city.toLowerCase() === lower) {
      return entry.city;
    }
    if (entry.aliases.includes(lower)) {
      return entry.city;
    }
  }

  // 2. Conservative typo auto-correction (edit distance <= 1 for length >= 4)
  if (lower.length >= 4) {
    let bestCity: string | null = null;
    let bestDist = 2;

    for (const entry of KNOWN_CITIES) {
      const cityDist = editDistance(lower, entry.city.toLowerCase());
      if (cityDist < bestDist) {
        bestDist = cityDist;
        bestCity = entry.city;
      }
      for (const alias of entry.aliases) {
        const aliasDist = editDistance(lower, alias);
        if (aliasDist < bestDist) {
          bestDist = aliasDist;
          bestCity = entry.city;
        }
      }
    }

    if (bestCity) {
      return bestCity;
    }
  }

  // 3. Clean Title Case fallback for unlisted cities
  return toTitleCase(cleaned);
}

/**
 * Returns alternate city spellings to try ONLY when the primary backend search
 * returns 0 results (e.g. if a manager saved "Bangalore" instead of "Bengaluru").
 */
export function getAlternateCityNames(canonicalCity: string): string[] {
  const lower = cleanQuery(canonicalCity).toLowerCase();
  const match = KNOWN_CITIES.find(
    (entry) =>
      entry.city.toLowerCase() === lower || entry.aliases.includes(lower),
  );
  if (!match?.dbAlternates) {
    return [];
  }
  return match.dbAlternates.filter(
    (alt) => alt.toLowerCase() !== canonicalCity.toLowerCase(),
  );
}
