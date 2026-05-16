const cheerio = require('cheerio');
const { get } = require('../utils/request');
const logger = require('../utils/logger');

const WEIBO_HOT_URL = 'https://s.weibo.com/top/summary';

/**
 * Fetch Weibo hot search topics
 * @param {number} count - Number of topics to fetch
 * @returns {Promise<Array>} List of hot topics
 */
async function fetchWeiboHot(count = 20) {
  logger.info('Fetching Weibo hot search topics');
  
  try {
    const html = await get(WEIBO_HOT_URL);
    if (!html) {
      logger.warn('Empty response from Weibo, returning empty list');
      return [];
    }

    const $ = cheerio.load(html);
    const topics = [];

    $('#pl_top_realtimehot table tbody tr').each((index, element) => {
      if (index === 0) return; // Skip header row
      if (topics.length >= count) return false;

      const rank = $(element).find('.td-01').text().trim();
      const titleEl = $(element).find('.td-02 a');
      const title = titleEl.text().trim();
      const hotValue = $(element).find('.td-02 span').text().trim();
      const link = `https://s.weibo.com${titleEl.attr('href')}`;
      const tag = $(element).find('.td-02 i').text().trim() || 'hot';

      if (title && rank) {
        topics.push({
          platform: 'weibo',
          rank: parseInt(rank),
          title,
          hotValue: hotValue ? parseInt(hotValue.replace(/[^0-9]/g, '')) : 0,
          link,
          tag,
          fetchTime: new Date().toISOString()
        });
      }
    });

    logger.info(`Fetched ${topics.length} Weibo hot topics`);
    return topics;
  } catch (error) {
    logger.error(`Failed to fetch Weibo hot topics: ${error.message}`);
    // Empty data fallback
    return [];
  }
}

module.exports = fetchWeiboHot;
