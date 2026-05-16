const axios = require('axios');
const axiosRetry = require('axios-retry').default;
const iconv = require('iconv-lite');
const logger = require('./logger');

// Initialize axios client with default config
const client = axios.create({
  timeout: parseInt(process.env.REQUEST_TIMEOUT || 10000),
  responseType: 'arraybuffer',
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }
});

// Configure retry logic for rate limits and network errors
axiosRetry(client, {
  retries: parseInt(process.env.RETRY_COUNT || 3),
  retryDelay: (retryCount) => {
    const delay = parseInt(process.env.RETRY_DELAY || 1000) * Math.pow(2, retryCount - 1);
    logger.info(`Retrying request (attempt ${retryCount}) after ${delay}ms`);
    return delay;
  },
  retryCondition: (error) => {
    // Retry on network errors, 5xx errors, and 429 Too Many Requests
    return (
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      error.response?.status === 429 ||
      (error.response?.status >= 500 && error.response?.status < 600)
    );
  }
});

/**
 * Wrapper for axios get request with encoding handling
 * @param {string} url - Request URL
 * @param {object} config - Axios request config
 * @param {string} encoding - Response encoding (default: utf-8)
 * @returns {Promise<any>} Decoded response data
 */
async function get(url, config = {}, encoding = 'utf-8') {
  try {
    const response = await client.get(url, config);
    return iconv.decode(Buffer.from(response.data), encoding);
  } catch (error) {
    logger.error(`Request failed for ${url}: ${error.message}`);
    // Empty data fallback: return empty string on failure to prevent crashes
    return '';
  }
}

module.exports = { get };
