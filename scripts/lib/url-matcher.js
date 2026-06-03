// Vehicle URL matching utilities

/**
 * Build search terms for a vehicle
 * Returns normalized terms for matching against URLs
 */
function buildSearchTerms(vehicle) {
  const terms = {
    make: vehicle.make.toLowerCase(),
    model: vehicle.model.toLowerCase(),
    makeModel: `${vehicle.make.toLowerCase()}-${vehicle.model.toLowerCase()}`,
    makeModelSpace: `${vehicle.make.toLowerCase()} ${vehicle.model.toLowerCase()}`,
    modelAlone: vehicle.model.toLowerCase(),
    years: []
  };

  // Generate year range
  for (let year = vehicle.yearStart; year <= vehicle.yearEnd; year++) {
    terms.years.push(year);
  }

  return terms;
}

/**
 * Normalize a string for matching
 * Lowercase, strip non-alphanumeric (except hyphens and spaces), collapse whitespace
 */
function normalizeString(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extract year from URL if present
 * Looks for 4-digit years between 1990-2030
 */
function extractYearFromUrl(url) {
  const yearMatch = url.match(/\b(19\d{2}|20[0-3]\d)\b/);
  return yearMatch ? parseInt(yearMatch[1]) : null;
}

/**
 * Check if URL looks like a review article
 * Filters out tag pages, category pages, author pages, etc.
 */
function looksLikeReviewUrl(url, reviewKeywords = []) {
  const normalized = normalizeString(url);

  // Exclude obvious non-review pages
  const excludePatterns = [
    '/tag/',
    '/category/',
    '/author/',
    '/page/',
    '/search',
    '/preview/',
    '/gallery/',
    '/news/',
    '/video/',
    '/photos/',
    '/specifications/'
  ];

  for (const pattern of excludePatterns) {
    if (normalized.includes(pattern)) {
      return false;
    }
  }

  // Check for review keywords if provided
  if (reviewKeywords.length > 0) {
    return reviewKeywords.some(keyword => normalized.includes(keyword));
  }

  // Default review indicators
  const reviewIndicators = ['review', 'test', 'drive', 'first-drive', 'road-test', 'tested'];
  return reviewIndicators.some(indicator => normalized.includes(indicator));
}

/**
 * Match a URL against a vehicle's search terms
 * Returns { matched: boolean, confidence: number, matchedVia: string }
 */
function matchUrlToVehicle(url, vehicle) {
  const normalizedUrl = normalizeString(url);
  const terms = buildSearchTerms(vehicle);
  const urlYear = extractYearFromUrl(url);

  let confidence = 0;
  let matchedVia = 'no-match';

  // Check if URL contains make and model (hyphenated or spaced)
  // Use word boundaries to avoid partial matches
  const makeModelHyphen = terms.makeModel.replace(/\s+/g, '-');
  const makeModelNoSpace = terms.makeModel.replace(/-/g, '');
  const makeModelRegex = new RegExp(`\\b(${makeModelHyphen}|${makeModelNoSpace}|${terms.makeModelSpace.replace(' ', '[\\s-]')})\\b`, 'i');
  const hasMakeModel = makeModelRegex.test(normalizedUrl);

  // Check if URL contains make (with word boundaries)
  const makeRegex = new RegExp(`\\b${terms.make}\\b`, 'i');
  const hasMake = makeRegex.test(normalizedUrl);

  // Check if URL contains model (with word boundaries to avoid substring matches)
  // This prevents "ES" from matching "tesla", "tested", "polestar", etc.
  const modelRegex = new RegExp(`\\b${terms.modelAlone}\\b`, 'i');
  const hasModel = modelRegex.test(normalizedUrl);

  // Calculate confidence based on matches
  if (hasMakeModel) {
    // If year is detected and OUTSIDE vehicle's range, reject the match
    if (urlYear && (urlYear < vehicle.yearStart || urlYear > vehicle.yearEnd)) {
      confidence = 0;
      matchedVia = 'year-mismatch';
    } else if (urlYear && urlYear >= vehicle.yearStart && urlYear <= vehicle.yearEnd) {
      // Year is in range - high confidence
      confidence = 1.0;
      matchedVia = 'make-model-year';
    } else {
      // No year detected - medium confidence (could be generation review)
      confidence = 0.7;
      matchedVia = 'make-model';
    }
  } else if (hasMake && hasModel) {
    // If year is detected and OUTSIDE vehicle's range, reject the match
    if (urlYear && (urlYear < vehicle.yearStart || urlYear > vehicle.yearEnd)) {
      confidence = 0;
      matchedVia = 'year-mismatch';
    } else if (urlYear && urlYear >= vehicle.yearStart && urlYear <= vehicle.yearEnd) {
      // Year is in range - high confidence
      confidence = 1.0;
      matchedVia = 'make-model-year-separate';
    } else {
      // No year detected - medium confidence
      confidence = 0.7;
      matchedVia = 'make-model-separate';
    }
  } else if (hasModel) {
    // Match on model alone only for unique model names
    // Lower confidence since it could be a different make
    // If year is detected and OUTSIDE vehicle's range, reject the match
    if (urlYear && (urlYear < vehicle.yearStart || urlYear > vehicle.yearEnd)) {
      confidence = 0;
      matchedVia = 'year-mismatch';
    } else if (urlYear && urlYear >= vehicle.yearStart && urlYear <= vehicle.yearEnd) {
      confidence = 0.6;
      matchedVia = 'model-year';
    } else {
      // No year detected - low confidence
      confidence = 0.4;
      matchedVia = 'model-only';
    }
  }

  return {
    matched: confidence >= 0.4,
    confidence,
    matchedVia,
    extractedYear: urlYear
  };
}

/**
 * Check if URL is likely a valid article URL
 * Filters out obvious non-article URLs
 */
function isValidArticleUrl(url) {
  try {
    const urlObj = new URL(url);

    // Exclude URLs with query parameters (search results, etc.)
    if (urlObj.search && urlObj.search.length > 1) {
      return false;
    }

    // Exclude URLs that are too short (homepage, category pages)
    if (urlObj.pathname.split('/').filter(p => p.length > 0).length < 2) {
      return false;
    }

    // Exclude common non-article extensions
    const badExtensions = ['.pdf', '.jpg', '.png', '.gif', '.zip', '.xml'];
    if (badExtensions.some(ext => urlObj.pathname.endsWith(ext))) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
}

module.exports = {
  buildSearchTerms,
  normalizeString,
  extractYearFromUrl,
  looksLikeReviewUrl,
  matchUrlToVehicle,
  isValidArticleUrl
};
