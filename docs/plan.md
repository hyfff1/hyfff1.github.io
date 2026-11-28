# 个人网站改版：三个方案和落地步骤

Nov 28, 2026 · @Eric

## 结论

最终决定：B 和 C 都做。首页用 B 的 3D 开场，四个主角（硬币、光点网络、数据柱阵、决策曲面）串成一个随滚动变形的故事；C 的 3D 书桌做成单独的 /desk/ 页面。两个方案的正文是同一套左右分栏（下文称为“正文布局”），区别在开场：B 是一个跟着滚动变化的 3D 主角，C 是一张要点开屏幕才能进入的 3D 书桌。

- 方案 B，3D 主角开场： 约 2 周。主角可以是硬币，也可以换成别的，见方案 B 里的“开场主角”表。
- 方案 C，沉浸式 3D 书桌： 约 3–5 周，要学 Blender。完整做法按 Henry 网站的源码拆解，写在方案 C 里。
实现以另外两个标签页为准： 动效清单 写了每个动效的编号和参数，Agent 提示词 可以直接交给 agent。本页下面方案 B、C 里的步骤和代码是早期草稿，只作参考。

要先想清楚的一点： 寒假大约 5 周，稳定币挤兑模拟器已经把这段时间排满了。B 可以和模拟器交替推进；C 的工作量和模拟器差不多，两件事只能先做一件。

不管选哪个，都先做“第 0 步”的内容修改，再做“正文布局”。“加分模块”可以叠加到任何一个方案上，其中最推荐“因子周报自动更新”。

## 方案对比

两个方案的正文完全一样，区别在访客怎么进门：B 打开就看到 3D 主角，往下滚进入正文；C 要先点开 3D 屏幕。

| 方案 | 工期 | 难度 | 要新学的东西 | 手机表现 | HR 能否一眼找到信息 | 主要风险 |
| --- | --- | --- | --- | --- | --- | --- |
| B 3D 主角开场 | 约 2 周（正文布局 3–4 天 + 开场 5–7 天） | 中 | Three.js、GSAP、Lenis 的基础用法 | 好，手机上显示静态图 | 能，往下滚就是正文 | 3D 拖慢加载，必须做兜底 |
| C 沉浸式 3D 书桌 | 3–5 周 | 高 | Blender 建模和烘焙、Three.js、CSS3D、Vite | 差，手机直接进简洁版 | 要多点一步，必须有“简洁版”按钮 | 和挤兑模拟器抢寒假时间 |

首页结构示意 · 3 个方案

图里最左边是 B 和 C 共用的正文布局：B 滚到底、C 的简洁版和手机版都是它。

## 第 0 步：先改内容（所有方案通用，约 1 天）

这一步只改文字和文件，不动设计。要注意：网站的中英文文字都存在 script.js 的 i18n 字典里，页面加载时会用字典覆盖 HTML 里的文字，第一次打开默认显示英文。所以改文字要同时改 script.js 里 zh 和 en 两处，index.html 里的默认文字也顺手改掉。

| # | 改什么 | 现在 | 改成 | 在哪里改 |
| --- | --- | --- | --- | --- |
| 1 | 名字 | lamwanfung | LAM Wan Fung (Eric) | index.html 的 <title>、<h1>、.brand、头像 alt；script.js 的 footer.rights |
| 2 | 定位 | Data Analytics · Agent Engineer | Decision Analytics · FinTech · AI Agents | hero.role；<title> 和 description |
| 3 | 一句话介绍 | 把数据变成决策，把重复工作交给 Agent。 | 用数据和 AI Agent，做更好的金融决策。（英文：Building data and AI-agent tools for better financial decisions.） | hero.tagline |
| 4 | 教育 | 香港科技大学 · 工业工程与决策分析（本科） | HKUST · BEng in Decision Analytics · 预计 2029 年毕业；另加一条 HKCC（理大）统计与数据科学副学士 | education.*；在 HTML 里复制一张 education-card |
| 5 | 项目顺序 | 社团数据库在前 | 因子流水线放第一，社团数据库放最后 | index.html 的 #projects 里调换两张卡片 |
| 6 | 项目写法 | 只有一段描述 | 问题 → 做法 → 结果数字 → 技术标签 → 链接 | projects.* |
| 7 | 技能 | 包括“快速学习”“团队领导” | 分三组：金融与量化、数据、AI Agent，每项后面写“见某项目” | skills.* |
| 8 | 简历 | .docx | PDF，文件名如 LAM_Wan_Fung_Resume_EN.pdf | 仓库根目录；联系区的下载链接 |
| 9 | 联系方式 | 只有邮箱 | 邮箱 + GitHub + LinkedIn | 联系区 |
| 10 | 没上线的项目 | script.js 里有 3 个 Agent 演示项目的文案，页面上没有 | 做完再放，或删掉 projects.p2–p4 | script.js |

因子流水线要写上结果数字。 跑一次 run_weekly.py，从最新的 JSON 摘要里取：样本外平均 IC、IR、组合年化收益、最大回撤、同期 VOO 年化收益。如果跑输 VOO 也照实写。“跑输大盘，但样本外 IC 稳定为正”本身就是诚实的研究结论，面试官更看重你怎么检验。项目卡片上加一句“仅供研究，不构成投资建议”。

经历用“动作 + 对象 + 结果数字”来写。 方括号里填真实数字，没有数字的就不写，不要编：

- Non-JUPAS 数据库：清洗 [X] 条 Telegram 录取记录并导入 SQLite；搭建带邀请码的中文自然语言查询系统，[Y] 名顾问试用。
- 短视频自动化：把每条视频的制作时间从 [X] 分钟降到 [Y] 分钟。
- 汇丰虚拟实习：保留“虚拟实习”字样，放在经历最后。
隐私检查。 仓库是公开的，简历文件任何人都能下载。上线前确认简历里没有住址和证件号。另外，如果邮箱里的 8 位数字是你的手机号，等于把电话也公开了，可以考虑换一个用名字注册的邮箱。

## 正文布局：B 和 C 共用（3–4 天）

方案 A 不再单独考虑。但它的左右分栏就是 B 往下滚之后的正文，也是 C 的简洁版和手机版，所以下面这些步骤两个方案都要做。

做完的效果：电脑上左栏固定，放名字、定位、一句话介绍、导航和社交链接；右栏滚动，放关于、经历、项目、教育。鼠标移动时有一圈柔和的光跟着走，悬停在某段经历上时其他段落变淡。手机上自动变成单栏。技术上只用你现在的 HTML、CSS、JS，不加任何库。

A1. 建分支，在本地预览（半小时）

- 在仓库里建一个 redesign 分支，改完再合并回 main，改版期间线上网站不受影响。
- 在网站文件夹里运行 python -m http.server 8000，用浏览器打开 http://localhost:8000 预览。方案 B 用到的 JS 模块必须这样打开，双击 HTML 文件会报错。
A2. 改成左右分栏（1 天）

- HTML：把现在的顶部导航和首屏合并成左栏 <header class="side">；右栏 <main class="content"> 放各个 section。语言切换移到左栏底部。
- “技能”不再单独成节，改成“关于”里的一行标签，其余的放进项目的技术标签里。右栏顺序：关于 → 经历 → 项目 → 教育。
- 核心 CSS（宽度 1024px 以下保持单栏，左栏内容变成页面顶部）：
```js
@media (min-width: 1024px) {
  .layout { display: grid; grid-template-columns: 5fr 7fr; gap: 64px;
            max-width: 1200px; margin: 0 auto; padding: 0 48px; }
  .side { position: sticky; top: 0; height: 100vh; padding: 96px 0;
          display: flex; flex-direction: column; justify-content: space-between; }
  .content { padding: 96px 0; }
}
```

A3. 导航跟随滚动高亮（半天）

- 每个导航项前面有一条横线，默认 32px；滚到对应的 section 时变成 64px、颜色变深。
```js
const links = document.querySelectorAll('.nav a');
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle('active',
      a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => io.observe(s));
```

A4. 悬停时其他卡片变淡（半天）

- 经历和项目的外层加 class="list"，每张卡片加 class="item"。整张卡片可以点击，标题旁加一个右上箭头，悬停时箭头轻轻移动。
```js
@media (hover: hover) {
  .item { transition: opacity .2s ease, background .2s ease; }
  .list:hover .item { opacity: .5; }
  .list .item:hover { opacity: 1; background: var(--surface); }
}
```

A5. 鼠标聚光灯（半小时）

- 只在有鼠标的设备上开启。颜色用你现在的红色点缀 #e5484d，透明度压得很低。
```js
if (matchMedia('(pointer: fine)').matches) {
  addEventListener('pointermove', e => {
    document.body.style.setProperty('--x', e.clientX + 'px');
    document.body.style.setProperty('--y', e.clientY + 'px');
  });
}
```

```js
body::before { content: ""; position: fixed; inset: 0; pointer-events: none;
  background: radial-gradient(600px at var(--x) var(--y),
              rgba(229, 72, 77, .06), transparent 80%); }
```

A6. 滚动淡入（半小时）

- 给卡片加 .reveal：初始向下偏移 12px、透明；进入视口时用 IntersectionObserver 加上 .in，渐变到原位。每张卡片只播一次。
A7. 尊重“减少动画”设置（10 分钟）

```js
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; }
  body::before { display: none; }
}
```

A8. 项目卡片加缩略图（半天）

- 因子流水线：截一张报告里的净值曲线图。图片导出成 WebP，宽度不超过 800px。
- 挤兑模拟器做完后再补一张。
完成标准： 电脑上左栏不动、右栏滚动，导航随滚动高亮；手机上单栏显示正常；中英文切换后所有文字都对；Lighthouse 性能分在 90 以上。

## 方案 B：3D 主角开场（约 2 周 = 正文布局 + 5–7 天）

注： 最终做法是四个主角串成一个故事，见《动效清单》的故事板和 H 表。本节以硬币为例的步骤是早期草稿。

做完的效果：打开网站，整屏只有一枚金属硬币，跟着鼠标轻轻倾斜，有重量感。往下滚，镜头推近、硬币翻面，最后碎成几百个光点散开，露出正文布局。手机和低性能设备上显示一张静态硬币图。思路来自 Oryzo：只做一个主角物体，把它的惯性和景深做好。

先把正文布局做完并上线，再加这一段。这样即使 3D 没做完，网站也已经是新版。

### 开场主角：为什么是硬币，还能换成什么

选主角看三点：只有一个物体，这是 Oryzo 的做法，一个物体才能把重量和惯性做到位；和你的方向有关，HR 一眼能联想到 fintech；能用代码直接生成，不依赖 Blender，风险最低。硬币三点都满足：它是“钱”，也是稳定币，碎成光点后正好接上挤兑模拟器里的持币人。但它不是唯一的选择：

| 主角 | 它在说你什么 | 鼠标和滚动时怎么动 | 难度 | 素材从哪里来 |
| --- | --- | --- | --- | --- |
| 金属硬币（刻 LWF） | 做 fintech，做稳定币研究 | 跟着鼠标倾斜；滚动时翻面，最后碎成光点 | 低 | 代码生成 |
| 持币人光点网络 | 做复杂系统模拟，直接对应挤兑模拟器 | 鼠标点哪里，“谣言”就从哪里扩散，光点由白变红；滚动时镜头穿过网络 | 中 | 代码生成 |
| 真实数据柱阵 | 做量化研究，用的是真数据 | 几十根柱子代表本周各股票的因子得分，鼠标扫过时柱子抬起并显示代码和数值；滚动时柱子收拢成一条净值曲线 | 中 | 因子周报的 summary.json，配合加分模块 M1 每周自动更新 |
| 决策曲面 | 读决策分析专业 | 一张起伏的风险–收益曲面，一颗小球沿坡度滚向最优点；滚动时曲面形状变化 | 中高 | 代码生成 |
| 名字立体字 | 和专业无关 | 鼠标推动字母，字母之间有碰撞 | 中 | 字体文件 |

我的看法：硬币最稳；光点网络和数据柱阵更有辨识度，因为它们展示的是你自己的项目和数据，别人抄不走；名字立体字最常见，不建议。下面 B1–B7 的步骤对任何主角都适用，换主角只影响 B1（设计）和 B3（建模）。

### 逐步做法（以硬币为例）

| 工具 | 用途 | 授权 |
| --- | --- | --- |
| Three.js | 3D 渲染 | MIT 开源 |
| GSAP + ScrollTrigger | 用滚动控制动画时间线 | 2025 年 4 月起全部免费，包括商用（来源） |
| Lenis | 平滑滚动和惯性 | MIT 开源（来源） |

B1. 设计硬币（半天）

- 原创设计：正面刻姓名缩写“LWF”，背面刻一条净值曲线，边缘刻“DECISION · ANALYTICS · FINTECH”。不要照搬真实港币的图案。
- 在纸上或 Figma 里画两面的黑白图（白色是凸起，黑色是凹下），导出 1024×1024 的 PNG。这两张图下一步会变成浮雕。
B2. 把库放进仓库（1 小时）

- 从 npm 下载 three、gsap、lenis 的发布文件，放进 vendor/ 文件夹，固定版本号。不要直接引用 CDN：有些 CDN 在内地访问不稳定，放在自己的仓库里最可靠。
- GSAP 和 Lenis 用普通 <script> 引入；Three.js 用 importmap：
```js
<script type="importmap">
{ "imports": { "three": "./vendor/three.module.min.js",
               "three/addons/": "./vendor/addons/" } }
</script>
```

B3. 搭场景和硬币（1–2 天）

- 在 hero.js 里建场景。金属反光靠环境贴图，硬币就是一个很扁的圆柱，正反面用 B1 的图做浮雕，不需要 Blender：
```js
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#coin'),
                                           antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100);
camera.position.z = 6;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const metal = new THREE.MeshStandardMaterial({ color: 0xd9b46a, metalness: 1, roughness: 0.3 });
const front = metal.clone();
front.bumpMap = new THREE.TextureLoader().load('img/coin-front.png');
front.bumpScale = 1;               // 浮雕深浅，自己调
const back = metal.clone();        // 背面同理，用 coin-back.png

const coin = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.12, 128),
                            [metal, front, back]);   // 侧面、顶面、底面
coin.rotation.x = Math.PI / 2;     // 让圆面朝向镜头
const coinGroup = new THREE.Group();
coinGroup.add(coin);
scene.add(coinGroup);
```

B4. 惯性和鼠标跟随（半天）

- 硬币不直接跟着鼠标跳，而是每一帧朝目标角度靠近一小步。系数越小，硬币显得越“重”。另外加一点很慢的自转。
```js
const target = { x: 0, y: 0 };
addEventListener('pointermove', e => {
  target.x = (e.clientY / innerHeight - 0.5) * 0.4;
  target.y = (e.clientX / innerWidth - 0.5) * 0.6;
});
function tick() {
  coinGroup.rotation.x += (target.x - coinGroup.rotation.x) * 0.06;
  coinGroup.rotation.y += (target.y - coinGroup.rotation.y) * 0.06;
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();
```

B5. 用滚动驱动动画（1–2 天）

- 首屏区域设为 200vh 高，canvas 用 position: sticky; top: 0 固定在视口里，滚完这 200vh 才进入正文。
- 接上 Lenis 和 ScrollTrigger（写法来自 Lenis 的官方说明），再用一条时间线把滚动进度映射到动画。下面是示意，spin、dots 这些变量按你的代码改：
```js
const lenis = new Lenis();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top',
                                 end: 'bottom bottom', scrub: 1 } })
  .to(camera.position, { z: 3, ease: 'none' }, 0)          // 镜头推近
  .to(spin, { y: Math.PI, ease: 'power1.inOut' }, 0)       // 翻到背面
  .to(dots.material, { opacity: 1 }, 0.7)                  // 光点出现
  .to(coinOpacity, { value: 0 }, 0.7);                     // 硬币淡出
```

- 碎成光点：在硬币表面随机取 600 个点做成 THREE.Points。滚动进度在 0.7–1 之间时，每个点沿自己的方向向外飞并淡出，正文标题同时淡入。
B6. 兜底和性能（1 天）

- 屏幕宽度小于 768px、系统开了“减少动画”、浏览器不支持 WebGL，这三种情况都不加载 3D，直接显示 img/coin.webp（从你自己的场景里截图）：
```js
const lite = matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches
  || !document.createElement('canvas').getContext('webgl2');
if (!lite) import('./hero.js');
```

- 名字和一句话介绍是普通 HTML 文字，叠在 canvas 上面。3D 还没加载完，访客也能先看到你是谁。canvas 加 aria-hidden="true"。
- 首屏离开视口后停止渲染（用 IntersectionObserver 控制循环的开关），省电也不抢正文的性能。
- 贴图用 1024px 的 WebP。用浏览器开发者工具的 Network 面板检查，首屏总下载量尽量控制在 2 MB 以内。
B7. 调手感（半天到 1 天）

- 反复调三个数：鼠标跟随系数（0.06）、scrub 的延迟（1）、金属的粗糙度（0.3）。在自己的电脑和一台旧电脑上都试一遍。
完成标准： 电脑上打开 2 秒内看到名字和硬币；滚动顺滑，开发者工具 Performance 面板里帧率接近 60；手机上直接看到静态图和正文；关掉 3D 后网站仍然完整可用。

## 方案 C：沉浸式 3D 书桌（3–5 周）

注： C 的完整工作原理、机位、交互和模型约定已经写进《动效清单》，实现步骤见《Agent 提示词》第 6、7 条。本节是早期草稿。

做完的效果：打开网站是一个 3D 书桌场景，镜头缓慢环绕。点击桌上的显示器，镜头推进到屏幕前，屏幕里是一个“桌面系统”，可以打开“关于我”“项目”“简历”等窗口。思路来自 Henry Heffernan：外层的 3D 场景和屏幕里的 2D 系统是分开开发的（他的仓库）。

前提：先把方案 A 做完。它会同时充当手机版和“简洁版”。只有寒假时间很充裕、而且你想展示前端和 3D 能力时才选 C；对 fintech 岗位来说，多出来的工作量换来的加分有限。

C1. 学 Blender 基础（1 周）

- 跟一套入门教程（例如 Blender Guru 的甜甜圈系列），学会建模、材质、灯光和烘焙。
C2. 建场景（1 周）

- 做低多边形的桌子、显示器、键盘、台灯、杯子和几本书，不要出现真实品牌的 logo。
- 可以用免费的 CC0 模型（如 Poly Haven、Kenney）补充细节，下载前确认授权。
- 桌上可以放和你相关的小物件：一枚方案 B 的硬币、一本写着“IEDA”的笔记本。
C3. 烘焙光照并导出（2–3 天）

- 在 Blender 里把灯光和阴影“烘焙”进贴图，网页上就不用实时计算阴影，普通电脑也跑得动。
- 导出 .glb 文件，开启 Draco 压缩。模型加贴图总共控制在 3–5 MB 以内。
C4. 在网页里加载场景（2–3 天）

- 用 Three.js 的 GLTFLoader 加 DRACOLoader 读入模型，用 LoadingManager 做加载进度条。
- 镜头用 OrbitControls，但限制角度和距离，避免访客转到桌子底下。
C5. 点击屏幕进入（2–3 天）

- 用 Raycaster 检测是否点中显示器，再用 GSAP 把镜头移到屏幕正前方。
- 镜头到位后有两种做法，先做简单版：
- 简单版：淡出 3D，全屏显示一个 HTML 做的“桌面系统”页面。
- 进阶版：用 Three.js 的 CSS3DRenderer 把一个 iframe 贴在显示器屏幕的位置，3D 和网页同时存在。对齐和交互都很费时间。
C6. 做屏幕里的“桌面系统”（1 周）

- 新建 os.html：任务栏、桌面图标、可以拖动和关闭的窗口。窗口有“关于我”“项目”“简历（PDF）”“联系”。
- 窗口里的文字直接复用方案 A 的内容，不要写两份。
C7. 退路（半天）

- 右上角始终显示“简洁版 / Classic view”按钮，链接到方案 A 的页面。
- 手机默认进入简洁版。第一次加载时提示“点击屏幕进入”。
完成标准： 普通网络下模型 5 秒内加载完；不会操作 3D 的人也能在 10 秒内找到简历；手机自动进入简洁版。

## 加分模块（可以叠加到任何一个方案上）

这三个模块让网站从“介绍你”变成“展示你做的东西在跑”。最推荐 M1：它用的是现成的项目，工作量最小。

### M1. 因子周报自动更新（2–3 天，最推荐）

效果：网站上有一个每周自动更新的“因子周报”页面，首页的项目卡片上显示最新几个数字和更新日期。全程不需要服务器。

- 让流水线能在云端跑。 你的仓库标的是 Windows 平台，而 GitHub 的云端运行环境用的是 Ubuntu。要检查文件路径的写法和文件编码；仓库里还没有 requirements.txt，要先补一个，至少包含 pandas。
- 在 quant-factor-weekly 仓库里加一个定时任务 .github/workflows/weekly.yml。下面的报告文件名是占位，按你实际生成的文件名改；actions/* 的版本号用官方文档里的最新版：
```js
name: weekly-report
on:
  schedule:
    - cron: "0 2 * * 6"     # 每周六 UTC 02:00，即香港时间上午 10 点
  workflow_dispatch:         # 允许手动触发
permissions:
  contents: write
jobs:
  run:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.11" }
      - run: pip install -r requirements.txt
      - run: python run_weekly.py
      - run: |
          mkdir -p docs
          cp reports/latest.html docs/index.html
          cp reports/latest.json docs/summary.json
          git config user.name "github-actions"
          git config user.email "actions@github.com"
          git add docs
          git commit -m "weekly report" || echo "no changes"
          git push
```

- 开启这个仓库的 GitHub Pages，来源选 main 分支的 /docs 文件夹。报告会出现在 hyfff1.github.io/quant-factor-weekly/。
- 主网站读取最新数字。 用 fetch('/quant-factor-weekly/summary.json') 读摘要，在项目卡片上显示“样本外 IC”“组合 vs VOO”“更新于 X 月 X 日”。两个页面在同一个域名下，不会遇到跨域问题。
- 注意事项：
- GitHub Actions 在公开仓库里使用标准运行器是免费的（来源）。
- 公开仓库连续 60 天没有活动，定时任务会被自动停用（来源）。每月看一眼 Actions 页面，被停用了就手动重新启用。
- Yahoo Finance 可能限制来自云服务器的请求。第一次先手动触发，看能不能顺利下载数据。
- 报告页和卡片上都写明“仅供研究，不构成投资建议”。
### M2. 挤兑模拟器网页版（项目做完后，约 3–4 天）

- 把规则版模拟的逻辑从 Python 改写成 JavaScript，放在 /runsim/ 页面。页面上有滑块（谣言可信度、现金占比、澄清时间），点“运行”后在浏览器里实时算出 72 小时的曲线。
- 大模型版的结果做成回放：把预先跑好的运行导出成 JSON，页面上拖动时间轴查看。理由文字标注为“模型生成的决策理由”。
- 不要在网页里直接调用大模型 API，密钥会暴露给所有访客。
- 也可以用 Pyodide 在浏览器里直接跑 Python，但首次打开要下载很大的文件，体验不如改写成 JavaScript。
### M3. 项目详情页（每个约半天）

- 每个主要项目一页，例如 /projects/quant.html。结构：问题 → 方法 → 结果（配图）→ 局限 → 我学到了什么 → 代码链接。
- 首页卡片点进去就是详情页。面试官想深入了解时，有地方可看。
## 上线和检查

每完成一个方案或模块，都按下面的清单检查一遍，再合并到 main。合并后 GitHub Pages 会自动发布，通常几分钟内生效。

发布流程：

- 在 redesign 分支上修改，用 python -m http.server 8000 在本地预览。
- 提交并推送到 GitHub。在仓库的 Pages 设置里确认发布来源（现在应该是 main 分支的根目录）。
- 检查没问题后，把 redesign 合并到 main。
- 等几分钟，打开 hyfff1.github.io，按 Ctrl+F5 强制刷新查看。
检查清单：

- ☐ 用手机实机打开：文字不溢出，按钮好点，菜单能用。
- ☐ 中英文切换后，每一段文字都对。
- ☐ 所有链接都能打开：GitHub、简历 PDF、邮箱。
- ☐ 在 Chrome 开发者工具里跑一次 Lighthouse，看性能、无障碍和 SEO 三项。
- ☐ 在 Network 面板看首屏下载量（方案 B 的目标是 2 MB 以内）。
- ☐ 在系统里开启“减少动画”后，动效会关掉。
- ☐ 仓库里没有密钥，也没有不想公开的个人信息。
- ☐ 让一位同学看 30 秒，说出“你是谁、在找什么、最好的项目是什么”。说不出来，就是内容还不够清楚。
分享卡片： 在 <head> 里加 Open Graph 标签。这样链接发到 WhatsApp、LinkedIn 时，会显示标题、简介和图片。og.png 用 1200×630 的尺寸，另外顺手加一个网站图标（favicon）。

```js
<meta property="og:title" content="LAM Wan Fung (Eric) — Decision Analytics · FinTech">
<meta property="og:description" content="HKUST Decision Analytics student building data and AI-agent tools for finance.">
<meta property="og:image" content="https://hyfff1.github.io/og.png">
<meta property="og:url" content="https://hyfff1.github.io/">
```

可选： 买一个自己名字的域名，在 GitHub Pages 设置里绑定。不是必需的。

## 参考资料

- GitHub Pages limits，GitHub 文档
- About billing for GitHub Actions，GitHub 文档
- 定时任务 60 天无活动自动停用的说明，GitHub 文档
- 8 Best Three.js Websites of 2026，Utsubo（内有 Oryzo 的技术拆解）
- Webflow makes GSAP 100% free，Webflow
- lenis，npm
- henryjeff/portfolio-website，GitHub
- brittanychiang.com
- hyfff1/hyfff1.github.io，你现在的网站仓库
- hyfff1/quant-factor-weekly，你的因子研究仓库
