const _ = require('lodash');
const logger = require('./utils/logger');

// Category keywords mapping for topic classification
const CATEGORY_KEYWORDS = {
  entertainment: ['明星', '综艺', '电影', '电视剧', '音乐', '演唱会', '艺人', '演员', '歌手', '娱乐', '偶像', '选秀', '红毯', '颁奖'],
  tech: ['科技', 'AI', '人工智能', '芯片', '手机', '互联网', '程序员', '开源', '云计算', '大数据', '区块链', '元宇宙', 'APP', '软件', '硬件', '5G', '6G'],
  sports: ['体育', '足球', '篮球', '奥运会', '世界杯', 'NBA', 'CBA', '运动员', '比赛', '冠军', '联赛', '电竞', '运动会', '网球', '游泳'],
  society: ['社会', '民生', '交通', '天气', '灾害', '安全', '教育', '医疗', '就业', '社区', '城市', '乡村', '公益', '法治'],
  finance: ['财经', '股票', '基金', '银行', '利率', '经济', 'GDP', '投资', '理财', '房价', '物价', '税收', '企业', '上市', '收购'],
  international: ['国际', '美国', '俄罗斯', '乌克兰', '欧盟', '联合国', '外交', '贸易', '战争', '全球', '海外']
};

/**
 * Classify topic into category based on keywords
 * @param {string} title - Topic title
 * @returns {string} Category name
 */
function classifyTopic(title) {
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(keyword => title.includes(keyword))) {
      return category;
    }
  }
  return 'other';
}

/**
 * Aggregate topics from multiple platforms, categorize and analyze trends
 * @param {Array} allTopics - List of topics from all platforms
 * @param {boolean} enableTrendAnalysis - Whether to perform trend analysis
 * @returns {object} Aggregated result with categories and trend analysis
 */
function aggregateTopics(allTopics, enableTrendAnalysis = true) {
  logger.info('Aggregating and analyzing hot topics');

  // Categorize all topics
  const categorized = _.groupBy(allTopics, topic => classifyTopic(topic.title));

  // Find cross-platform topics (same title appears on multiple platforms)
  const titleGroups = _.groupBy(allTopics, 'title');
  const crossPlatformTopics = Object.values(titleGroups)
    .filter(group => group.length > 1)
    .map(group => ({
      title: group[0].title,
      platforms: group.map(t => t.platform),
      totalHotValue: _.sumBy(group, 'hotValue'),
      averageRank: _.meanBy(group, 'rank'),
      latestFetchTime: _.maxBy(group, 'fetchTime').fetchTime
    }))
    .sort((a, b) => b.totalHotValue - a.totalHotValue);

  const result = {
    fetchTime: new Date().toISOString(),
    totalTopics: allTopics.length,
    categories: categorized,
    crossPlatformTopics
  };

  if (enableTrendAnalysis) {
    // Calculate hot value distribution by platform
    const platformStats = _.chain(allTopics)
      .groupBy('platform')
      .mapValues(topics => ({
        count: topics.length,
        totalHotValue: _.sumBy(topics, 'hotValue'),
        averageHotValue: _.meanBy(topics, 'hotValue'),
        topTopics: _.take(_.sortBy(topics, t => -t.hotValue), 3)
      }))
      .value();

    // Calculate category trend
    const categoryTrend = _.chain(categorized)
      .mapValues(topics => ({
        count: topics.length,
        totalHotValue: _.sumBy(topics, 'hotValue'),
        trend: topics.length > (allTopics.length / Object.keys(categorized).length) ? 'rising' : 'stable'
      }))
      .value();

    result.trendAnalysis = {
      platformStats,
      categoryTrend,
      hottestCategory: _.maxBy(Object.entries(categoryTrend), ([, stats]) => stats.totalHotValue)?.[0] || 'unknown'
    };
  }

  logger.info('Topic aggregation and analysis completed');
  return result;
}

module.exports = { aggregateTopics, classifyTopic };
