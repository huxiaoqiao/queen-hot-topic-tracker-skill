require('dotenv').config();
const fetchWeiboHot = require('./fetchers/weibo');
const fetchToutiaoHot = require('./fetchers/toutiao');
const fetchBaiduRising = require('./fetchers/baidu');
const { aggregateTopics } = require('./aggregator');
const logger = require('./utils/logger');

const PLATFORM_FETCHERS = {
  weibo: fetchWeiboHot,
  toutiao: fetchToutiaoHot,
  baidu: fetchBaiduRising
};

/**
 * Main entry function: fetch hot topics from selected platforms and return aggregated result
 * @param {object} params - Function parameters
 * @param {number} params.count - Number of topics to fetch per platform
 * @param {Array} params.platforms - List of platforms to fetch
 * @param {boolean} params.enableTrendAnalysis - Whether to enable trend analysis
 * @returns {Promise<object>} Structured hot topic result
 */
async function fetchHotTopics(params = {}) {
  const {
    count = 20,
    platforms = ['weibo', 'toutiao', 'baidu'],
    enableTrendAnalysis = true
  } = params;

  logger.info('Starting hot topic fetch task', { count, platforms, enableTrendAnalysis });

  // Validate platforms
  const validPlatforms = platforms.filter(p => Object.keys(PLATFORM_FETCHERS).includes(p));
  if (validPlatforms.length === 0) {
    logger.warn('No valid platforms selected, returning empty result');
    return {
      fetchTime: new Date().toISOString(),
      totalTopics: 0,
      categories: {},
      crossPlatformTopics: [],
      trendAnalysis: null
    };
  }

  // Fetch topics from all selected platforms in parallel
  const fetchPromises = validPlatforms.map(platform => 
    PLATFORM_FETCHERS[platform](count)
  );
  const allResults = await Promise.all(fetchPromises);
  const allTopics = allResults.flat();

  // Aggregate and analyze
  const result = aggregateTopics(allTopics, enableTrendAnalysis);

  logger.info('Hot topic fetch task completed', { totalTopics: result.totalTopics });
  return result;
}

// Run directly if executed as script
if (require.main === module) {
  fetchHotTopics()
    .then(result => console.log(JSON.stringify(result, null, 2)))
    .catch(error => {
      logger.error('Task failed', error);
      process.exit(1);
    });
}

module.exports = fetchHotTopics;
