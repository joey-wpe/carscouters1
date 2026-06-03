// Outlet configurations for critic review discovery
// Each outlet has a sitemap URL and optional URL patterns to filter reviews

const OUTLETS = {
  // Failed outlets to retry (from Manus' analysis)
  jalopnik: {
    name: 'Jalopnik',
    sitemapUrl: 'https://jalopnik.com/sitemap.xml',
    urlPatterns: ['/2'], // Article slugs start with /2
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  electrek: {
    name: 'Electrek',
    sitemapUrl: 'https://electrek.co/sitemap_index.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  drivingCa: {
    name: 'Driving.ca',
    sitemapUrl: 'https://driving.ca/sitemap.xml',
    urlPatterns: ['/reviews/'],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  motor1: {
    name: 'Motor1',
    sitemapUrl: 'https://www.motor1.com/sitemap_index.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  autoblog: {
    name: 'Autoblog',
    sitemapUrl: 'https://www.autoblog.com/sitemap.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  wheelsMagazineAu: {
    name: 'Wheels Magazine AU',
    sitemapUrl: 'https://www.wheelsmag.com.au/sitemap_index.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  insideevs: {
    name: 'InsideEVs',
    sitemapUrl: 'https://insideevs.com/sitemap_index.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  driveAu: {
    name: 'Drive.com.au',
    sitemapUrl: 'https://www.drive.com.au/sitemap.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  // New outlets to add
  theDrive: {
    name: 'The Drive',
    sitemapUrl: 'https://www.thedrive.com/sitemap.xml',
    urlPatterns: ['/reviews/'],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  hagerty: {
    name: 'Hagerty',
    sitemapUrl: 'https://www.hagerty.com/media/sitemap.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  petrolicious: {
    name: 'Petrolicious',
    sitemapUrl: 'https://petrolicious.com/sitemap.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  truthAboutCars: {
    name: 'The Truth About Cars',
    sitemapUrl: 'https://www.thetruthaboutcars.com/sitemap.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  motorweek: {
    name: 'MotorWeek',
    sitemapUrl: 'https://www.motorweek.org/sitemap.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  carwowUk: {
    name: 'Carwow (UK)',
    sitemapUrl: 'https://www.carwow.co.uk/sitemap.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive', 'first-drive']
  },

  carsAndBids: {
    name: 'Cars and Bids',
    sitemapUrl: 'https://carsandbids.com/sitemap.xml',
    urlPatterns: [],
    reviewKeywords: ['review', 'test', 'drive']
  }
};

// User-Agent for all HTTP requests
const USER_AGENT = 'CarScouters/1.0 (+https://carscouters.com; research bot)';

// Rate limiting
const MAX_CONCURRENT_OUTLETS = 3;
const REQUEST_DELAY_MS = 2000;
const MAX_SITEMAP_RECURSION_DEPTH = 2;

module.exports = {
  OUTLETS,
  USER_AGENT,
  MAX_CONCURRENT_OUTLETS,
  REQUEST_DELAY_MS,
  MAX_SITEMAP_RECURSION_DEPTH
};
