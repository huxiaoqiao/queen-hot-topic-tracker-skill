const cheerio = require('cheerio');
const { get } = require('../utils/request');
const logger = require('../utils/logger');

const BAIDU_RISING_URL = 'https://top.baidu.com/board?tab=realtime';

/**
 * Fetch Baidu index rising words
 * @param {number} count - Number of topics to fetch
 * @returns {Promise<Array>} List of rising topics
 */
async function fetchBaiduRising(count = 20) {
  logger.info('Fetching Baidu index rising words');
  
  try {
    const html = await get(BAIDU_RISING_URL, {}, 'gbk'); // Baidu uses GBK encoding
    if (!html) {
      logger.warn('Empty response from Baidu, returning empty list');
      return [];
    }

    const $ = cheerio.load(html);
    const topics = [];

    $('.category-wrap_iQLoo .horizontal_1eKyQ').each((index, element) => {
      if (topics.length >= count) return false;

      const title = $(element).find('.c-single-text-ellipsis').text().trim();
      const hotValue = $(element).find('.hot-index_1Bl1a').text().trim();
      const link = $(element).find('a').attr('href');
      const trend = $(element).find('.trend-value_2T8xZ').text().trim();
      const tag = $(element).find('.tag_2V4mE').text().trim() || 'rising';

      if (title) {
        topics.push({
          platform: 'baidu',
          rank: index + 1,
          title,
          hotValue: hotValue ? parseInt(hotValue.replace(/[^0-9]/g, '')) : 0,
          link,
          tag,
          trend: trend || 'stable',
          fetchTime: new Date().toISOString()
        });
      }
    });

    logger.info(`Fetched ${topics.length} Baidu rising topics`);
    return topics;
  } catch (error) {
    logger.error(`Failed to fetch Baidu rising topics: ${error.message}`);
    // Empty data fallback
    return [];
  }
}

module.exports = fetchBaiduRising;
