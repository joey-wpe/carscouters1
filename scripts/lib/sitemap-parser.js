const fs = require('fs');
const path = require('path');
const { XMLParser } = require('fast-xml-parser');
const { promisify } = require('util');
const { gunzip } = require('zlib');
const pRetry = require('p-retry');

const gunzipAsync = promisify(gunzip);

/**
 * Fetch a URL with retry logic
 */
async function fetchWithRetry(url, userAgent, retries = 3) {
  return pRetry(
    async () => {
      const response = await fetch(url, {
        headers: {
          'User-Agent': userAgent,
          'Accept': 'application/xml,text/xml,*/*'
        },
        signal: AbortSignal.timeout(30000) // 30 second timeout
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response;
    },
    {
      retries,
      onFailedAttempt: error => {
        console.log(`  Retry ${error.attemptNumber}/${retries + 1} for ${url}: ${error.message}`);
      }
    }
  );
}

/**
 * Check if content is gzipped and decompress if needed
 */
async function maybeDecompress(buffer, contentEncoding, url) {
  const isGzipped = contentEncoding === 'gzip' || url.endsWith('.gz');

  if (isGzipped) {
    try {
      return await gunzipAsync(buffer);
    } catch (error) {
      console.warn(`  Warning: Failed to decompress ${url}, trying as plain text`);
      return buffer;
    }
  }

  return buffer;
}

/**
 * Fetch and cache a sitemap
 */
async function fetchSitemap(url, userAgent, cacheDir) {
  // Create cache directory if it doesn't exist
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  // Generate cache filename from URL
  const cacheKey = url.replace(/[^a-z0-9]/gi, '_');
  const cachePath = path.join(cacheDir, `${cacheKey}.xml`);

  // Check cache first
  if (fs.existsSync(cachePath)) {
    console.log(`  Using cached sitemap: ${url}`);
    return fs.readFileSync(cachePath, 'utf-8');
  }

  console.log(`  Fetching sitemap: ${url}`);

  try {
    const response = await fetchWithRetry(url, userAgent);
    const contentEncoding = response.headers.get('content-encoding');

    // Get response as buffer to handle gzip
    const buffer = Buffer.from(await response.arrayBuffer());
    const decompressed = await maybeDecompress(buffer, contentEncoding, url);
    const xml = decompressed.toString('utf-8');

    // Cache the result
    fs.writeFileSync(cachePath, xml);

    return xml;
  } catch (error) {
    throw new Error(`Failed to fetch sitemap ${url}: ${error.message}`);
  }
}

/**
 * Parse sitemap XML and extract URLs
 */
function parseSitemapXml(xml) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_'
  });

  const parsed = parser.parse(xml);

  // Handle sitemap index (list of sitemaps)
  if (parsed.sitemapindex) {
    const sitemaps = parsed.sitemapindex.sitemap;
    const sitemapArray = Array.isArray(sitemaps) ? sitemaps : [sitemaps];

    return {
      type: 'index',
      sitemaps: sitemapArray.map(s => s.loc)
    };
  }

  // Handle regular sitemap (list of URLs)
  if (parsed.urlset) {
    const urls = parsed.urlset.url;
    const urlArray = Array.isArray(urls) ? urls : [urls];

    return {
      type: 'urlset',
      urls: urlArray.map(u => ({
        loc: u.loc,
        lastmod: u.lastmod || null
      }))
    };
  }

  throw new Error('Unrecognized sitemap format');
}

/**
 * Recursively fetch all URLs from a sitemap (handles sitemap indexes)
 */
async function fetchAllSitemapUrls(
  sitemapUrl,
  userAgent,
  cacheDir,
  depth = 0,
  maxDepth = 2
) {
  if (depth > maxDepth) {
    console.warn(`  Warning: Max recursion depth reached for ${sitemapUrl}`);
    return [];
  }

  const xml = await fetchSitemap(sitemapUrl, userAgent, cacheDir);
  const parsed = parseSitemapXml(xml);

  if (parsed.type === 'index') {
    console.log(`  Found sitemap index with ${parsed.sitemaps.length} sub-sitemaps`);

    // Recursively fetch all sub-sitemaps
    const allUrls = [];
    for (const subSitemapUrl of parsed.sitemaps) {
      try {
        const urls = await fetchAllSitemapUrls(
          subSitemapUrl,
          userAgent,
          cacheDir,
          depth + 1,
          maxDepth
        );
        allUrls.push(...urls);
      } catch (error) {
        console.warn(`  Warning: Failed to fetch sub-sitemap ${subSitemapUrl}: ${error.message}`);
      }
    }

    return allUrls;
  }

  // Return URLs from regular sitemap
  return parsed.urls.map(u => u.loc);
}

/**
 * Delay helper for rate limiting
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  fetchWithRetry,
  fetchSitemap,
  parseSitemapXml,
  fetchAllSitemapUrls,
  delay
};
