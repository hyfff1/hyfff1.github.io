// Project pages. `repo` ties a project to its public repository (used for the live "updated" date).
// Block types: h (heading), p, list, table, figure (drawn in src/render/figures.js), images.
export const CASE_ORDER = ['admissions-system', 'finbert-earnings', 'factor-research', 'group-planner', 'bus-chatbot'];
export const FEATURED = CASE_ORDER.slice(0, 4);

const factorRepo = 'https://github.com/hyfff1/quant-factor-weekly';
const finbertRepo = 'https://github.com/hyfff1/finbert-earnings-sentiment';
const plannerRepo = 'https://github.com/hyfff1/yuefan-planner';
const plannerLive = 'https://yuefan-planner.dingxi-hk.workers.dev';

export const cases = {
  'admissions-system': {
    figure: 'time',
    en: {
      field: 'AI and data', title: 'Non-JUPAS Admissions System', short: 'Admissions System',
      line: 'One student’s application report used to take 5 to 6 hours. It now takes about 10 minutes.',
      status: 'In use, being rebuilt', role: 'Independent developer', period: 'Aug 2026 – Present',
      tools: ['Python', 'SQLite', 'FastAPI', 'Natural language to SQL', 'Cloudflare'],
      blocks: [
        ['h', 'Overview'],
        ['p', 'Dingxi is an education consultancy in Hong Kong. Its advisers help associate-degree students apply to university. I built the system they use to match a student’s grades with past offers and to prepare the application report. Five advisers use it.'],
        ['h', 'The problem'],
        ['p', 'Preparing one report took 5 to 6 hours. And advice built on a single past case can mislead, because it hides how much data there is behind it.'],
        ['h', 'What I built'],
        ['list', [
          'A pipeline that cleans about 20,000 past offer records (2021–2026) and loads them into SQLite: university, subject, CGPA and outcome.',
          'Questions in plain Chinese. A language model writes the SQL, and a read-only layer accepts only a single SELECT or WITH statement, so the model cannot change the data.',
          'Views of sample size, median, range and trend beside every match, so advice rests on how much data exists.',
        ]],
        ['figure', 'guardrail'],
        ['h', 'Rebuilding it with AI agents'],
        ['p', 'I designed a human-in-the-loop framework for rebuilding the system with AI agents: 8 quality gates, 25 recommendation rules, more than 290 automated tests, and my own hands-on acceptance at every stage.'],
        ['h', 'Where it stands'],
        ['p', 'A WeChat mini program and web app on Cloudflare have been in development since December 2026 and have not launched. The public version will show only aggregated ranges. The code and the records are private.'],
      ],
    },
    zh: {
      field: 'AI 与数据', title: 'Non-JUPAS 升学系统', short: '升学系统',
      line: '准备一份学生申请报告，以前要五六个小时，现在约 10 分钟。',
      status: '使用中，正在重构', role: '独立开发者', period: '2026.08 – 至今',
      tools: ['Python', 'SQLite', 'FastAPI', '自然语言转 SQL', 'Cloudflare'],
      blocks: [
        ['h', '概览'],
        ['p', '鼎熙是香港的一家升学顾问公司，帮副学士学生申请大学。我搭建了顾问用的系统，把学生的成绩和历年录取记录匹配起来，再生成申请报告。现在有 5 位顾问在用。'],
        ['h', '问题'],
        ['p', '准备一份报告要五六个小时。而且只看个别案例给建议容易出错，因为看不出背后到底有多少数据。'],
        ['h', '我做了什么'],
        ['list', [
          '数据管道：清洗约 20,000 条历年录取记录（2021–2026）存入 SQLite，涵盖大学、学科、CGPA 和录取结果。',
          '用中文直接提问：大模型写 SQL，只读执行层只放行单条 SELECT 或 WITH 语句，所以模型改不了数据。',
          '每个匹配结果都附上样本量、中位数、区间和趋势，给建议时看得到数据有多少。',
        ]],
        ['figure', 'guardrail'],
        ['h', '用 AI Agent 重构'],
        ['p', '我设计了一套 Human-in-the-Loop 的 AI Agent 开发框架来重构系统：8 道质量门禁、25 条推荐规则、290 多项自动测试，每个阶段都由我亲自验收。'],
        ['h', '目前进度'],
        ['p', '微信小程序和配套网页（放在 Cloudflare）从 2026 年 12 月开始开发，还没上线。公开版只会显示汇总范围。代码和原始记录不公开。'],
      ],
    },
  },

  'finbert-earnings': {
    figure: 'finbert', repo: 'finbert-earnings-sentiment', links: { repo: finbertRepo },
    en: {
      field: 'Finance and AI', title: 'Does the Tone of an Earnings Release Predict the Stock?', short: 'Earnings Tone Study',
      line: 'It explains the jump at the next open, and nothing after it.',
      status: 'Completed', role: 'Personal project', period: '2026',
      tools: ['Python', 'FinBERT', 'SEC EDGAR', 'pandas'],
      blocks: [
        ['h', 'Overview'],
        ['p', 'I scored 18,561 earnings releases from 514 large US companies, January 2018 to December 2026, with FinBERT, a language model trained on financial text. Then I checked whether a change in tone lined up with the stock’s return.'],
        ['h', 'Why'],
        ['p', 'If a model can read tone, it is tempting to trade on it. The useful question is when the information is already in the price.'],
        ['h', 'Approach'],
        ['list', [
          'Collect every quarterly-results filing from SEC EDGAR, with the time the SEC accepted it.',
          'Drop tables and legal boilerplate, and keep the first 20 narrative sentences.',
          'Score each sentence with FinBERT and average them into one tone per release.',
          'Split the first trading day at the open, and rank releases by tone and by return each month.',
        ]],
        ['h', 'Result'],
        ['table', ['Return window', 'Rank correlation with tone change', 't'], [
          ['Overnight gap, last close to open', '0.104', '10.3'],
          ['Open to close', '−0.007', '−0.7'],
          ['Next 20 trading days', '−0.005', '−0.5'],
          ['Next 60 trading days', '−0.004', '−0.3'],
        ]],
        ['p', 'Buying the best third and shorting the worst third at the open gave a Sharpe ratio of −0.56 after costs.'],
        ['h', 'What I learned'],
        ['p', 'Splitting the after-hours test by year showed 52 basis points a day since 2024, with t = 3.0. I had found that split after looking at the data, so I wrote the rule down and ran it once on April to December 2026, which that test had not used. It made 1.6 basis points a day, and lost 11 after costs.'],
        ['h', 'Limits'],
        ['list', [
          'Times are when the SEC accepted the filing. Press releases often go out earlier.',
          'All 514 companies are still listed today, which flatters the sample.',
          'Some tables need minute-bar data that cannot be shared, so only their summaries are in the repository.',
        ]],
        ['p', 'Code written with the help of an AI assistant. For research only, not investment advice.'],
      ],
    },
    zh: {
      field: '金融与 AI', title: '业绩公告的语气能预测股价吗？', short: '业绩公告语气研究',
      line: '能解释下一次开盘的跳空，之后就没有用了。',
      status: '已完成', role: '个人项目', period: '2026',
      tools: ['Python', 'FinBERT', 'SEC EDGAR', 'pandas'],
      blocks: [
        ['h', '概览'],
        ['p', '我用 FinBERT（专门读财经文字的语言模型）给 514 家美国大公司的 18,561 份业绩公告打分，时间是 2018 年 1 月到 2026 年 12 月，再看语气变化和股价回报有没有关系。'],
        ['h', '为什么做'],
        ['p', '模型能读出语气，就很容易想拿它来交易。真正要问的是：这些信息在什么时候已经反映在价格里了。'],
        ['h', '做法'],
        ['list', [
          '从 SEC EDGAR 抓取每一份季度业绩文件，连同 SEC 收到的时间。',
          '去掉表格和法律套话，保留前 20 句叙述文字。',
          '用 FinBERT 逐句打分，平均成每份公告的语气分。',
          '把第一个交易日在开盘处切开，每个月按语气和回报分别排名。',
        ]],
        ['h', '结果'],
        ['table', ['回报区间', '与语气变化的秩相关', 't 值'], [
          ['隔夜跳空（前收盘到开盘）', '0.104', '10.3'],
          ['开盘到收盘', '−0.007', '−0.7'],
          ['之后 20 个交易日', '−0.005', '−0.5'],
          ['之后 60 个交易日', '−0.004', '−0.3'],
        ]],
        ['p', '开盘买入语气最好的三分之一、卖空最差的三分之一，扣成本后夏普比率是 −0.56。'],
        ['h', '学到的事'],
        ['p', '把盘后测试按年份拆开，2024 年以后看起来每天赚 52 个基点，t = 3.0。但这是看过数据才发现的，所以我先写定规则，再用没用过的 2026 年 4 月到 12 月验一次：每天只剩 1.6 个基点，扣成本后亏 11 个基点。'],
        ['h', '局限'],
        ['list', [
          '时间用的是 SEC 收到文件的时间，新闻稿往往更早发出。',
          '514 家公司都是现在还在上市的，样本会偏好看。',
          '部分表格要用不能公开的分钟数据，所以仓库里只放汇总结果。',
        ]],
        ['p', '程序有 AI 助手帮忙写。仅供研究，不构成投资建议。'],
      ],
    },
  },

  'factor-research': {
    figure: 'curve', repo: 'quant-factor-weekly', links: { repo: factorRepo, report: '/report/' },
    en: {
      field: 'Quantitative finance', title: 'US Equity Factor Research', short: 'Factor Research',
      line: 'Five price factors, 63 large US stocks, four years. None is significant, and the portfolio trailed VOO.',
      status: 'Completed, can be rerun weekly', role: 'Personal project', period: '2026',
      tools: ['Python', 'pandas', 'Yahoo Finance prices'], reportText: 'Read the full report (Chinese)',
      blocks: [
        ['h', 'Overview'],
        ['p', 'A program that downloads daily prices, scores 63 large US stocks on five price factors, holds the top 15 in equal weight, and compares the result with VOO, an S&P 500 fund, after costs.'],
        ['h', 'Why'],
        ['p', 'Backtests are easy to make look good. I wanted one that can be rerun every week and that charges real costs.'],
        ['h', 'Approach'],
        ['list', [
          'Factors: 12-1 and 3-1 month momentum, 60-day volatility, distance from the 52-week high, and distance from the 50-day average.',
          'Costs of 10 basis points on each buy and each sell, with 199 weekly rebalances.',
          'The last 40% of dates reported separately, and a correction for testing five factors at once.',
        ]],
        ['h', 'Result'],
        ['table', ['Annualised return after costs', 'Factor portfolio', 'VOO'], [
          ['Full period', '14.0%', '17.5%'],
          ['First 60%, to 15 May 2025', 'about 11%', 'about 22%'],
          ['Last 40%, from 16 May 2025', '21.8%', '12.8%'],
        ]],
        ['p', 'The Sharpe ratio is 0.84 and the worst fall is 18.1%. The lead in the last 40% is not proof of skill: the first 60% went the other way, and the weekly gap to VOO is not significant in either part.'],
        ['h', 'What I learned'],
        ['p', 'The first version had three mistakes, and it looked better because of them. I fixed each one, wrote a test for it, and reran everything.'],
        ['list', [
          'Direction: the statistics ignored which way each factor was meant to work.',
          'Overlapping weeks: the same week was counted about five times in the t-statistics.',
          'Trading cost: replacing a stock was charged once instead of twice.',
        ]],
        ['h', 'Limits'],
        ['list', [
          'The 63 stocks are today’s large companies, picked by hand, which flatters past returns.',
          'Scores and trades use the same closing price, which is not possible in practice.',
        ]],
        ['p', 'For research only, not investment advice.'],
      ],
    },
    zh: {
      field: '量化金融', title: '美股因子研究', short: '因子研究',
      line: '五个价格因子，63 只美国大盘股，四年数据。没有一个因子显著，组合也没有跑赢 VOO。',
      status: '已完成，可每周重跑', role: '个人项目', period: '2026',
      tools: ['Python', 'pandas', 'Yahoo Finance 价格'], reportText: '阅读完整报告',
      blocks: [
        ['h', '概览'],
        ['p', '一个研究程序：下载日线价格，按五个价格因子给 63 只美国大盘股打分，等权持有前 15 只，扣除成本后和 VOO（标普 500 基金）比较。'],
        ['h', '为什么做'],
        ['p', '回测很容易做得好看。我想做一个能每周重跑、把真实成本算进去的。'],
        ['h', '做法'],
        ['list', [
          '因子：12-1 月动量、3-1 月动量、60 日波动率、离 52 周高点的距离、离 50 日均线的距离。',
          '买卖各收 10 个基点，一共 199 次每周换股。',
          '最后 40% 的日期单独计算，并对同时检验五个因子做校正。',
        ]],
        ['h', '结果'],
        ['table', ['扣成本后的年化收益', '因子组合', 'VOO'], [
          ['全程', '14.0%', '17.5%'],
          ['前 60%（到 2025 年 5 月 15 日）', '约 11%', '约 22%'],
          ['后 40%（从 2025 年 5 月 16 日起）', '21.8%', '12.8%'],
        ]],
        ['p', '夏普 0.84，最大回撤 18.1%。后 40% 领先不能当成绩：前 60% 正好相反，两段里和 VOO 的每周差距都不显著。'],
        ['h', '学到的事'],
        ['p', '第一版有三个错误，而且正因为这些错误才显得更好看。我逐个改正、写了测试，再全部重跑。'],
        ['list', [
          '方向：统计时没有按每个因子的设定方向调整。',
          '重叠的周：t 值把同一周重复数了大约五次。',
          '交易成本：换一只股票只收了一次费用，应该收两次。',
        ]],
        ['h', '局限'],
        ['list', [
          '63 只股票是现在的大公司，手工挑选，会把过去的收益抬高。',
          '打分和成交用同一个收盘价，实际做不到。',
        ]],
        ['p', '仅供研究，不构成投资建议。'],
      ],
    },
  },

  'group-planner': {
    figure: 'planner', repo: 'yuefan-planner', links: { repo: plannerRepo, live: plannerLive },
    en: {
      field: 'Product and decisions', title: 'Suibian Ba (随便吧), a Group Planner', short: 'Suibian Ba (随便吧)',
      line: 'For WeChat groups where everyone says “whatever is fine”. Mark free hours, vote, and settle the plan.',
      status: 'Live', role: 'Personal project', period: 'Dec 2026',
      tools: ['TypeScript', 'React', 'Hono', 'Cloudflare Workers', 'D1'],
      blocks: [
        ['h', 'Overview'],
        ['p', 'A planning page a group can open from a WeChat link, with no sign-up. Friends paint the hours they are free, suggest and vote on food and activities, and the page finds the time and place that suit the most people.'],
        ['images', ['time', 'vote', 'result'], 'Screens from the running app, filled with sample data. The interface is in Chinese.'],
        ['h', 'The problem'],
        ['p', 'When everyone in a group chat says “随便” (whatever), nobody decides. And once one person answers, the rest tend to follow.'],
        ['h', 'Approach'],
        ['list', [
          'Blind by default: you see the heat map and the vote order only after you submit your own.',
          'Each person has two “love it” votes worth double, and two vetoes. Vetoes are anonymous, and the server never says who cast one.',
          'Free hours that touch merge into one block, and the page recommends stretches of two hours or more.',
          'A wheel breaks ties. The final plan exports as an invitation image or a calendar file, and the bill can be split afterwards in RMB or HKD.',
        ]],
        ['h', 'Where it stands'],
        ['p', 'It is live on Cloudflare Workers with a D1 database, and the scoring logic has automated tests.'],
      ],
    },
    zh: {
      field: '产品与决策', title: '随便吧：多人约饭小工具', short: '随便吧',
      line: '专治微信群里人人都说“随便”。涂上有空的时间，投票，把局定下来。',
      status: '已上线', role: '个人项目', period: '2026.12',
      tools: ['TypeScript', 'React', 'Hono', 'Cloudflare Workers', 'D1'],
      blocks: [
        ['h', '概览'],
        ['p', '从微信链接直接打开的约饭页面，不用注册。朋友涂上自己有空的时间，提名并投票选吃什么、玩什么，页面算出最多人合适的时间和选择。'],
        ['images', ['time', 'vote', 'result'], '截图来自实际运行的程序，里面是示例数据。'],
        ['h', '问题'],
        ['p', '群里人人都说“随便”，就没有人做决定。而一旦有人先开口，其他人又容易跟着选。'],
        ['h', '做法'],
        ['list', [
          '默认盲投：自己提交之后，才看得到热力图和票数排序。',
          '每人有 2 张“超爱”（算双倍分）和 2 张“排雷”。排雷完全匿名，服务器不会透露是谁投的。',
          '相邻的空闲小时自动合并成一段，优先推荐两小时以上的完整时段。',
          '平票用转盘决定。定局后可以导出邀请图或日历文件，账单也能用人民币或港币分摊。',
        ]],
        ['h', '目前进度'],
        ['p', '已在 Cloudflare Workers 上线，数据存在 D1，计分逻辑有自动测试。'],
      ],
    },
  },

  'bus-chatbot': {
    figure: null,
    en: {
      field: 'Language model application', title: 'HKUST Bus and Minibus Q&A Chatbot', short: 'Bus Chatbot',
      line: 'A campus transport chatbot that declines questions outside its scope.',
      status: 'Completed', role: 'Testing and validation, team of five', period: '2026',
      tools: ['Dify', 'RAGFlow', 'Chatbot testing'],
      blocks: [
        ['h', 'Overview'],
        ['p', 'A course project by a team of five. The chatbot answers questions about campus buses and minibuses, and says so when a question is out of scope.'],
        ['h', 'Approach'],
        ['p', 'The team built it in Dify and RAGFlow, with a knowledge base split by what the person is asking for, and a scope guard in front of it.'],
        ['h', 'My part'],
        ['p', 'I tested the chatbot’s answers, kept the team’s test log, and wrote the Test Results and Validation section of the final submission. I did not build the chatbot itself.'],
      ],
    },
    zh: {
      field: '大模型应用', title: '科大校巴 / 小巴问答机器人', short: '校巴问答机器人',
      line: '回答校园交通问题，超出范围的就说不知道。',
      status: '已完成', role: '测试与验证，5 人团队', period: '2026',
      tools: ['Dify', 'RAGFlow', '问答机器人测试'],
      blocks: [
        ['h', '概览'],
        ['p', '5 人团队的课程项目。机器人回答校巴和小巴的问题，遇到范围以外的问题会直接说明。'],
        ['h', '做法'],
        ['p', '团队用 Dify 和 RAGFlow 搭建，按提问意图拆分知识库，前面加一层范围守卫。'],
        ['h', '我的部分'],
        ['p', '我负责测试机器人的回答、记录团队的测试日志，并撰写最终提交里的「测试结果与验证」。机器人本身不是我搭建的。'],
      ],
    },
  },
};
