# queen-hot-topic-tracker-skill

OpenClaw Skill 用于每日自动抓取多平台热点话题，支持分类聚合和热度趋势分析，输出结构化JSON结果。

## 功能特性

- ✅ 多平台热点抓取：支持微博热搜、今日头条热点、百度指数上升词 Top20
- ✅ 智能分类：自动将热点话题分为娱乐、科技、体育、社会、财经、国际等类别
- ✅ 热度趋势分析：统计平台热度分布、分类热度趋势、识别跨平台热门话题
- ✅ 稳定性保障：
  - 空数据兜底：平台接口异常时返回空列表不崩溃
  - 频率限制重试：429/5xx 错误自动指数退避重试
  - 编码兼容：自动处理 GBK/UTF-8 编码问题
- ✅ 结构化输出：标准JSON格式，方便后续处理和展示

## 安装说明

### 1. 克隆项目
```bash
git clone https://github.com/your-username/queen-hot-topic-tracker-skill.git
cd queen-hot-topic-tracker-skill
```

### 2. 安装依赖
```bash
npm install
```

### 3. 配置环境变量
复制环境变量示例文件并修改配置：
```bash
cp .env.example .env
```

配置项说明：
```env
# 请求配置
REQUEST_TIMEOUT=10000          # 请求超时时间（毫秒）
RETRY_COUNT=3                  # 失败重试次数
RETRY_DELAY=1000               # 重试初始延迟（毫秒）
LOG_LEVEL=info                 # 日志级别

# 平台API密钥（后续版本支持API方式抓取时需要配置）
# WEIBO_API_KEY=your_weibo_api_key
# TOUTIAO_API_KEY=your_toutiao_api_key
# BAIDU_API_KEY=your_baidu_api_key
```

## API Key 配置方式

如果平台后续需要使用官方API接口抓取，请按照以下方式配置：

1. 在对应平台开放平台申请API密钥：
   - 微博开放平台：https://open.weibo.com/
   - 今日头条开放平台：https://open.toutiao.com/
   - 百度智能云：https://cloud.baidu.com/

2. 将申请到的API密钥填写到 `.env` 文件对应的配置项中

3. 修改对应平台的fetcher代码，使用API接口方式获取数据（当前版本使用公开页面抓取，无需API密钥）

## 使用方法

### 直接运行
```bash
npm start
```

### 作为OpenClaw Skill使用
1. 将项目目录放入OpenClaw的skills目录
2. 在OpenClaw配置中启用该skill
3. 调用入口函数 `fetchHotTopics`，支持以下参数：
   - `count`: 每个平台抓取的热点数量，默认20
   - `platforms`: 需要抓取的平台列表，可选值 `["weibo", "toutiao", "baidu"]`，默认全部
   - `enableTrendAnalysis`: 是否开启热度趋势分析，默认true

### 调用示例
```javascript
const fetchHotTopics = require('queen-hot-topic-tracker-skill');

// 抓取全部平台Top10热点并开启趋势分析
const result = await fetchHotTopics({
  count: 10,
  platforms: ["weibo", "toutiao", "baidu"],
  enableTrendAnalysis: true
});

console.log(JSON.stringify(result, null, 2));
```

## 输出结构示例
```json
{
  "fetchTime": "2026-05-16T10:00:00.000Z",
  "totalTopics": 60,
  "categories": {
    "entertainment": [...],
    "tech": [...],
    "sports": [...]
  },
  "crossPlatformTopics": [
    {
      "title": "跨平台热门话题",
      "platforms": ["weibo", "toutiao"],
      "totalHotValue": 1800000,
      "averageRank": 1.5
    }
  ],
  "trendAnalysis": {
    "platformStats": {...},
    "categoryTrend": {...},
    "hottestCategory": "entertainment"
  }
}
```

## 测试
运行所有测试用例：
```bash
npm test
```

测试覆盖：
- 空数据兜底逻辑
- 频率限制重试机制
- 编码兼容性处理
- 话题分类逻辑
- 聚合分析逻辑
- 主流程功能

## 版本历史
- v1.0.0: 初始版本，支持多平台热点抓取、分类聚合、热度趋势分析，修复空数据兜底、频率限制重试、编码兼容问题

## 许可证
MIT
