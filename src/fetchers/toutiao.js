const { get } = require('../utils/request');
const logger = require('../utils/logger');

const TOUTIAO_HOT_URL = 'https://www.toutiao.com/hot-event/hot-board/?origin=toutiao_pc';

/**
 * Fetch Toutiao hot topics
 * @param {number} count - Number of topics to fetch
 * @returns {Promise<Array>} List of hot topics
 */
async function fetchToutiaoHot(count = 20) {
  logger.info('Fetching Toutiao hot topics');
  
  try {
    const responseText = await get(TOUTIAO_HOT_URL);
    if (!responseText) {
      logger.warn('Empty response from Toutiao, returning empty list');
      return [];
    }

    const data = JSON.parse(responseText);
    if (!data?.data) {
      logger.warn('Invalid response format from Toutiao, returning empty list');
      return [];
    }

    const topics = data.data.slice(0, count).map((item, index) => ({
      platform: 'toutiao',
      rank: index + 1,
      title: item.Title,
      hotValue: item.HotValue,
      link: item.Url,
      tag: item.Label || 'hot',
      fetchTime: new Date().toISOString()
    }));

    logger.info(`Fetched ${topics.length} Toutiao hot topics`);
    return topics;
  } catch (error) {
    logger.error(`Failed to fetch Toutiao hot topics: ${error.message}`);
    // Empty data fallback
    return [];
  }
}

module.exports = fetchToutiaoHot;
