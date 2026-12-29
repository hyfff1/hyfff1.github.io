// Text for the home page and the project pages, in both languages.
// Rule: every fact here comes from content.json, the two résumés, a public repository's README,
// or a document Eric has shown (award record, course project slides).
// Interests and goals are labelled as such. Nothing is written as experience unless it happened.
// Name, email and links come from content.json; the 3D desk and /os/ read content.json only.

export const home = {
  en: {
    ui: {
      nav: { about: 'About', work: 'Work', journey: 'Journey', contact: 'Contact' },
      menu: 'Menu', close: 'Close', skip: 'Skip to content', home: 'Home',
      language: 'Language', cv: 'CV', status: 'Status', role: 'Role', period: 'When', tools: 'Built with', links: 'Links',
      viewProject: 'View case study', next: 'Next project', allWork: 'All work', repo: 'Code on GitHub', live: 'Open the live app',
      description: 'Finance, AI and decision tools by LAM Wan Fung (Eric), a Decision Analytics student at HKUST.',
    },
    hero: {
      name: 'LAM Wan Fung (Eric)',
      role: 'Decision Analytics student, HKUST',
      title: ['Thinking', 'Beyond Traditional', 'Finance.'],
      lead: 'Exploring the intersection of Financial Engineering, Artificial Intelligence and Technology.',
      fields: ['Financial Engineering', 'Artificial Intelligence', 'Investment Banking'],
      labels: ['Finance', 'AI', 'Investment Banking'],
      explore: 'Explore my work', cv: 'Download CV', cvOther: '中文简历',
    },
    about: {
      title: 'Curiosity Drives Everything.',
      paragraphs: [
        'I am a second-year BEng in Decision Analytics student at HKUST. I work across financial research, data systems and AI agents, turning ambiguous problems into tools that can be tested, explained and used.',
        'One of those tools is in daily work: the admissions system I built is used by five advisers. Others are studies whose main result is that an idea does not make money. I publish those too.',
      ],
      facts: [
        { label: 'Education', rows: ['BEng in Decision Analytics, HKUST, 2026 to 2029 (expected)', 'Associate in Statistics and Data Science with Distinction, HKCC (PolyU), 2024 to 2026'] },
        { label: 'Current focus', rows: ['Captain of a five-person team in the FrontierOR Challenge 2026, on AI agents for optimisation', 'Greater Bay Area Fintech Talent Initiative 2026', 'The 2nd Hong Kong quantitative trading competition, with a team', 'A WeChat mini program for the admissions system, not launched yet'] },
        { label: 'Career interests', rows: ['FinTech and AI', 'Financial engineering', 'Investment banking'] },
        { label: 'Tools I use', rows: ['Python (pandas, NumPy, PyTorch), SQL and SQLite, FastAPI, Excel, Git, R, C++'] },
        { label: 'Awards', rows: ['Dean’s List, HKCC, both semesters of 2025/26', 'Merit award, Hint Fiction Writing Competition, HKCC, February 2025', 'Recommendation award, 9th inter-school micro-fiction awards (陳贊一博士聯校微型小說創作獎), in secondary school, for the story 《兩株小草》'] },
        { label: 'Languages', rows: ['Cantonese (native), Mandarin, English'] },
      ],
    },
    interests: {
      title: 'Three Fields. One Direction.',
      lead: 'Keep scrolling. The network comes apart, and each field takes its own shape.',
      fields: [
        {
          id: 'finance', scene: 'finance', side: 'left', name: 'Financial Engineering', state: 'Working on it',
          body: 'I test trading ideas and publish what happens, including when they lose. None of my five price factors held up, and the portfolio trailed the market.',
          caption: 'These two lines are real: one dollar in my factor portfolio and one in VOO, December 2022 to December 2026, after costs.',
          topicsLabel: 'Interested in', topics: ['Quantitative finance', 'Financial modelling', 'Risk analysis'],
          link: { slug: 'factor-research', text: 'See the factor study' },
        },
        {
          id: 'ai', scene: 'neural', side: 'right', name: 'Artificial Intelligence', state: 'Working on it',
          body: 'Advisers ask my admissions system questions in plain Chinese, and it answers through read-only SQL. My earnings study reads 18,561 company releases with FinBERT.',
          caption: 'Eight layers, one for each quality gate in the framework I designed to build the admissions system.',
          topicsLabel: 'Interested in', topics: ['Machine learning', 'AI agents', 'Generative AI'],
          link: { slug: 'admissions-system', text: 'See the admissions system' },
        },
        {
          id: 'banking', scene: 'skyline', side: 'left', name: 'Investment Banking', state: 'An interest for now',
          body: 'I want to understand how companies are valued, bought and funded. The closest work I have is a financial appraisal of a light-rail link to HKUST, where I presented the data and the HK$5.9 billion capital cost. It is project appraisal, not deal work.',
          caption: 'An abstract skyline. Unlike the other two shapes, it does not stand for any work of mine.',
          topicsLabel: 'Interested in', topics: ['Valuation', 'M&A', 'Financial analysis', 'Capital markets'],
        },
      ],
    },
    chart: { portfolio: 'Factor portfolio $1.68', voo: 'VOO $1.90' },
    work: {
      title: 'Selected Work',
      lead: 'Four projects, with their methods, results and limits.',
      moreTitle: 'Also',
      more: [
        { title: 'HKUST Bus and Minibus Q&A Chatbot', slug: 'bus-chatbot', status: 'Completed', text: 'A team of five built it in Dify and RAGFlow. I tested its answers, kept the test log and wrote the validation section.' },
        { title: 'FrontierOR Challenge 2026', status: 'In progress', text: 'Team SimplexFlow, five members. As captain I designed how the team works with AI agents: one shared agent spec and six task-specific prompts. Contest rounds start in January 2027.' },
        { title: 'Light Rail to HKUST: Financial Appraisal', status: 'Completed', text: 'A five-person course project. I presented the data and the capital cost: 39 labelled inputs, half of them our own assumptions. Fares would cover 1.5% of the yearly cost, so we advised against building it now.' },
        { title: 'Daily Short-Video Automation', status: 'Completed', text: 'A Python and FFmpeg pipeline for conversion, face masking, audio, trimming and covers. It cut production from 3 hours to 15 minutes per video.' },
      ],
      github: {
        title: 'On GitHub', lead: 'My public repositories, read from GitHub automatically. New ones appear here on their own.',
        updated: 'Updated', noSummary: 'No description yet.', caseLink: 'Case study',
      },
    },
    journey: {
      title: 'Journey',
      items: [
        { when: 'Sep 2024 – Jun 2026', what: 'Associate in Statistics and Data Science', where: 'HKCC, The Hong Kong Polytechnic University', note: 'With Distinction. CGPA 3.83/4.30. Dean’s List in both semesters of 2025/26.' },
        { when: 'Sep 2024 – Present', what: 'Private tutor', where: 'Data science and mathematics', note: 'One-to-one lessons.' },
        { when: 'Aug 2026 – Present', what: 'Independent developer', where: 'Dingxi, education consultancy', note: 'Built and now rebuilding the advising team’s admissions system.' },
        { when: 'Sep 2026 – Jun 2029 (expected)', what: 'BEng in Decision Analytics', where: 'HKUST', note: 'Entered in Year 2 with advanced standing.' },
        { when: '2026 – 2027', what: 'IEDA Mentorship Programme', where: 'HKUST', note: 'Mentee, matched with an industry mentor.' },
        { when: 'Nov – Dec 2026', what: 'GREEN@COMMUNITY', where: 'Community environmental programme', note: 'Proposed sending trucks by need, from past collection weights and smart-bin data, to cut half-empty trips.' },
        { when: '2026, in progress', what: 'Greater Bay Area Fintech Talent Initiative', where: 'Convened by the HKMA, hosted by Bloomberg', note: 'Selected after interview.' },
        { when: 'Dec 2026 – Present', what: 'FrontierOR Challenge 2026', where: 'Team SimplexFlow', note: 'Team captain. AI agents for optimisation problems.' },
        { when: 'Dec 2026 – Present', what: '2nd Hong Kong quantitative trading competition', where: 'Team entry', note: 'Entered. No result yet.' },
      ],
    },
    contact: {
      title: ['The Future', 'Is Built Through', 'Exploration.'],
      lead: 'Let’s connect and exchange ideas.',
      note: 'Open to Decision Analytics, FinTech, data and AI-agent opportunities.',
      cv: 'Résumé', cvEn: 'English (PDF)', cvZh: '中文 (PDF)',
      desk: 'There is also a 3D version of my desk',
    },
  },

  zh: {
    ui: {
      nav: { about: '关于', work: '项目', journey: '经历', contact: '联系' },
      menu: '菜单', close: '关闭', skip: '跳到正文', home: '首页',
      language: '语言', cv: '简历', status: '状态', role: '角色', period: '时间', tools: '用到的技术', links: '链接',
      viewProject: '查看项目详情', next: '下一个项目', allWork: '全部项目', repo: 'GitHub 代码', live: '打开线上版本',
      description: '林云烽（Eric），香港科技大学决策分析学生，做金融、AI 和决策工具。',
    },
    hero: {
      name: 'LAM Wan Fung (Eric)',
      role: '香港科技大学 决策分析学生',
      title: ['在传统金融之外，', '多想一步。'],
      lead: '探索金融工程、人工智能与科技的交汇处。',
      fields: ['金融工程', '人工智能', '投资银行'],
      labels: ['金融', 'AI', '投资银行'],
      explore: '看我的项目', cv: '下载中文简历', cvOther: 'English CV',
    },
    about: {
      title: '一切从好奇开始。',
      paragraphs: [
        '我是香港科技大学决策分析本科二年级学生，关注金融研究、数据系统和 AI Agent。我喜欢把模糊的问题变成可检验、可解释、真正能使用的工具。',
        '其中一个已经在日常工作里使用：我做的升学系统，现在有 5 位顾问在用。另外几个是研究，主要结论是某个想法赚不到钱，我也照样公开。',
      ],
      facts: [
        { label: '教育', rows: ['香港科技大学，决策分析工学学士，2026 至 2029（预计）', '香港专上学院（理大），统计与数据科学副学士，优异成绩毕业，2024 至 2026'] },
        { label: '目前在做', rows: ['FrontierOR 2026 运筹优化 AI 智能体挑战赛，5 人队队长', '大湾区金融科技人才计划 2026', '第二届香港量化交易比赛，团队参赛', '升学系统的微信小程序，还没上线'] },
        { label: '职业兴趣', rows: ['金融科技与 AI', '金融工程', '投资银行'] },
        { label: '常用工具', rows: ['Python（pandas、NumPy、PyTorch）、SQL 与 SQLite、FastAPI、Excel、Git、R、C++'] },
        { label: '奖项', rows: ['香港专上学院院长荣誉榜，2025/26 学年两个学期', 'Hint Fiction 写作比赛优异奖，香港专上学院，2025 年 2 月', '第九届陈赞一博士联校微型小说创作奖推荐奖，中学时期，作品《两株小草》'] },
        { label: '语言', rows: ['粤语（母语）、普通话、英语'] },
      ],
    },
    interests: {
      title: '三个领域，一个方向。',
      lead: '继续往下滚动，网络会散开，每个领域变成自己的形状。',
      fields: [
        {
          id: 'finance', scene: 'finance', side: 'left', name: '金融工程', state: '正在做',
          body: '我检验交易想法，赢了输了都公开。我测的五个价格因子没有一个站得住，组合也没有跑赢大盘。',
          caption: '这两条线是真实数据：2022 年 12 月到 2026 年 12 月，1 美元放进我的因子组合和 VOO，扣掉成本后的走势。',
          topicsLabel: '感兴趣的主题', topics: ['量化金融', '财务建模', '风险分析'],
          link: { slug: 'factor-research', text: '查看因子研究' },
        },
        {
          id: 'ai', scene: 'neural', side: 'right', name: '人工智能', state: '正在做',
          body: '顾问用中文向我的升学系统提问，系统通过只读 SQL 回答。我的业绩公告研究用 FinBERT 读了 18,561 份公告。',
          caption: '一共八层，对应我为升学系统设计的开发框架里的 8 道质量门禁。',
          topicsLabel: '感兴趣的主题', topics: ['机器学习', 'AI Agent', '生成式 AI'],
          link: { slug: 'admissions-system', text: '查看升学系统' },
        },
        {
          id: 'banking', scene: 'skyline', side: 'left', name: '投资银行', state: '目前是兴趣',
          body: '我想弄懂公司怎样估值、并购和融资。目前最接近的作品是一份科大轻铁的财务评估，我负责讲数据和 59 亿港元的建造成本。它是项目评估，不是并购交易。',
          caption: '抽象的城市天际线。和前两个形状不同，它不代表我的任何作品。',
          topicsLabel: '感兴趣的主题', topics: ['估值', '并购', '财务分析', '资本市场'],
        },
      ],
    },
    chart: { portfolio: '因子组合 $1.68', voo: 'VOO $1.90' },
    work: {
      title: '精选项目',
      lead: '四个项目，写清方法、结果和局限。',
      moreTitle: '其他',
      more: [
        { title: '科大校巴 / 小巴问答机器人', slug: 'bus-chatbot', status: '已完成', text: '5 人团队用 Dify 和 RAGFlow 搭建。我负责测试回答、记录测试日志，并撰写测试与验证部分。' },
        { title: 'FrontierOR 2026 挑战赛', status: '进行中', text: 'SimplexFlow 队，5 人。我是队长，设计了全队和 AI Agent 协作的方式：一份统一的 Agent 规范，加 6 套分题型 Prompt。正式赛 2027 年 1 月开始。' },
        { title: '科大轻铁财务评估', status: '已完成', text: '5 人课程项目。我负责讲数据和建造成本：39 个输入都标明来源，其中一半是我们自己的假设。票价收入只够每年成本的 1.5%，所以我们建议现在不要建。' },
        { title: '每日短视频自动化', status: '已完成', text: '用 Python 和 FFmpeg 完成竖屏转换、人脸马赛克、混音、裁剪和封面，每条视频的制作时间从 3 小时降到 15 分钟。' },
      ],
      github: {
        title: 'GitHub 上的仓库', lead: '自动读取我的公开仓库，新建的仓库会自己出现在这里。',
        updated: '更新于', noSummary: '还没有写说明。', caseLink: '项目详情',
      },
    },
    journey: {
      title: '经历',
      items: [
        { when: '2024.09 – 2026.06', what: '统计与数据科学副学士', where: '香港专上学院（HKCC），香港理工大学', note: '优异成绩毕业，CGPA 3.83/4.30，2025/26 学年两个学期都在院长荣誉榜。' },
        { when: '2024.09 – 至今', what: '私人补习导师', where: '数据科学、数学', note: '一对一授课。' },
        { when: '2026.08 – 至今', what: '独立开发者', where: '鼎熙，升学顾问公司', note: '搭建了顾问团队的升学系统，现在正在重构。' },
        { when: '2026.09 – 2029.06（预计）', what: '决策分析工学学士', where: '香港科技大学', note: '二年级入学。' },
        { when: '2026 – 2027', what: 'IEDA 导师计划', where: '香港科技大学', note: '学员，与业界导师配对。' },
        { when: '2026.11 – 2026.12', what: '綠在區區', where: '社区环保项目', note: '提出按量派车：用过往回收重量和智能回收箱数据决定去哪里收，减少空车。' },
        { when: '2026，进行中', what: '大湾区金融科技人才计划', where: '金管局召集，Bloomberg 主办', note: '经面试入选。' },
        { when: '2026.12 – 至今', what: 'FrontierOR 2026 挑战赛', where: 'SimplexFlow 队', note: '队长，用 AI 智能体解运筹优化问题。' },
        { when: '2026.12 – 至今', what: '第二届香港量化交易比赛', where: '团队参赛', note: '已报名，还没有成绩。' },
      ],
    },
    contact: {
      title: ['未来，', '是一步步', '探索出来的。'],
      lead: '欢迎联系，交流想法。',
      note: '关注决策分析、金融科技、数据和 AI Agent 方向机会。',
      cv: '简历', cvEn: 'English (PDF)', cvZh: '中文 (PDF)',
      desk: '这里还有一张我的 3D 书桌',
    },
  },
};
