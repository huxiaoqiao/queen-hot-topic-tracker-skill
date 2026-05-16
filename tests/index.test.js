const nock = require('nock');
const iconv = require('iconv-lite');
const fetchHotTopics = require('../src/index');
const fetchWeiboHot = require('../src/fetchers/weibo');
const fetchToutiaoHot = require('../src/fetchers/toutiao');
const fetchBaiduRising = require('../src/fetchers/baidu');
const { aggregateTopics, classifyTopic } = require('../src/aggregator');
const { get } = require('../src/utils/request');

describe('Hot Topic Tracker Skill', () => {
  beforeEach(() => {
    nock.cleanAll();
  });

  // Test empty data fallback
  test('Empty data fallback returns empty array on fetch failure', async () => {
    nock('https://s.weibo.com').get('/top/summary').reply(500);
    const weiboTopics = await fetchWeiboHot();
    expect(weiboTopics).toEqual([]);

    nock('https://www.toutiao.com').get('/hot-event/hot-board/?origin=toutiao_pc').reply(404);
    const toutiaoTopics = await fetchToutiaoHot();
    expect(toutiaoTopics).toEqual([]);

    nock('https://top.baidu.com').get('/board?tab=realtime').reply(429);
    const baiduTopics = await fetchBaiduRising();
    expect(baiduTopics).toEqual([]);
  }, 30000);

  // Test rate limit retry
  test('Rate limit retry works for 429 errors', async () => {
    let attemptCount = 0;
    nock('https://test.com')
      .get('/test')
      .times(2)
      .reply(429)
      .get('/test')
      .reply(200, 'Success');

    const response = await get('https://test.com/test');
    expect(response).toBe('Success');
  }, 10000);

  // Test encoding compatibility
  test('Encoding compatibility handles GBK content', async () => {
    const gbkContent = iconv.encode('测试内容', 'gbk');
    nock('https://test.com').get('/gbk').reply(200, gbkContent);
    
    const response = await get('https://test.com/gbk', {}, 'gbk');
    expect(response).toBe('测试内容');
  });

  // Test topic classification
  test('Topic classification works correctly', () => {
    expect(classifyTopic('明星新电影上映')).toBe('entertainment');
    expect(classifyTopic('AI芯片最新进展')).toBe('tech');
    expect(classifyTopic('世界杯决赛结果')).toBe('sports');
    expect(classifyTopic('新的税收政策发布')).toBe('finance');
    expect(classifyTopic('联合国最新会议')).toBe('international');
    expect(classifyTopic('随机话题')).toBe('other');
  });

  // Test aggregation logic
  test('Topic aggregation and analysis works', () => {
    const testTopics = [
      { platform: 'weibo', title: '明星新电影', hotValue: 1000000, rank: 1, fetchTime: new Date().toISOString() },
      { platform: 'toutiao', title: '明星新电影', hotValue: 800000, rank: 2, fetchTime: new Date().toISOString() },
      { platform: 'weibo', title: 'AI芯片发布', hotValue: 500000, rank: 3, fetchTime: new Date().toISOString() }
    ];

    const result = aggregateTopics(testTopics, true);
    expect(result.totalTopics).toBe(3);
    expect(result.crossPlatformTopics.length).toBe(1);
    expect(result.crossPlatformTopics[0].title).toBe('明星新电影');
    expect(result.crossPlatformTopics[0].platforms).toEqual(['weibo', 'toutiao']);
    expect(result.trendAnalysis.hottestCategory).toBe('entertainment');
  });

  // Test main entry function
  test('Main fetchHotTopics function returns valid structure', async () => {
    // Mock all platform responses
    nock('https://s.weibo.com').get('/top/summary').reply(200, `
      <table><tbody>
        <tr><td class="td-01">1</td><td class="td-02"><a href="/weibo?q=test">Test Topic</a><span>1000000</span></td></tr>
      </tbody></table>
    `);

    nock('https://www.toutiao.com').get('/hot-event/hot-board/?origin=toutiao_pc').reply(200, JSON.stringify({
      data: [{ Title: 'Toutiao Test', HotValue: 900000, Url: 'https://toutiao.com/test', Label: 'hot' }]
    }));

    nock('https://top.baidu.com').get('/board?tab=realtime').reply(200, iconv.encode(`
      <div class="category-wrap_iQLoo">
        <div class="horizontal_1eKyQ">
          <a href="https://baidu.com/test"></a>
          <div class="c-single-text-ellipsis">Baidu Test</div>
          <div class="hot-index_1Bl1a">800000</div>
        </div>
      </div>
    `, 'gbk'));

    const result = await fetchHotTopics({ count: 1, enableTrendAnalysis: true });
    expect(result.fetchTime).toBeDefined();
    expect(result.totalTopics).toBeGreaterThan(0);
    expect(result.categories).toBeDefined();
    expect(result.trendAnalysis).toBeDefined();
  });
});
