# 驗收紀錄

日期：2026-11-29  
分支：`redesign`  
範圍：本地 Vite 開發伺服器、Chromium 自動化與生產建置；不代表已推送或部署线上。

## 狀態定義

- **已驗證**：有本倉庫的行為測試、單元測試或已查看截圖支持。
- **部分**：主要實作已存在，但與原規格有差異，或缺少指定互動／真實資料的最終驗證。
- **未驗證**：目前環境沒有足夠證據，不得當成完成。

## 本次完整驗證

執行 `npm test && npx playwright test && npm run build`：

- Node 單元測試：**22 passed，0 failed**。
- Playwright Chromium：**25 passed，0 failed**。
- Vite 生產建置：**成功，52 modules transformed**。
- 三頁額外通過零 console error、零 page error、零 HTTP ≥ 400 檢查。
- 最大 JavaScript chunk 為 597.99 kB（gzip 161.62 kB）；Vite 有 >500 kB 警告，但建置成功。首頁與書桌的 Three.js 入口仍由動態 import 按需載入。

已產生並逐張查看：

- `artifacts/home-375.png`：375×812，靜態海報與完整文字入口。
- `artifacts/home-768.png`：768×1024，平板寬度 3D 首頁。
- `artifacts/home-1440.png`：1440×1000，桌面硬幣首頁。
- `artifacts/hero-network.png`、`artifacts/hero-bars.png`、`artifacts/hero-surface.png`。
- `artifacts/desk-1440.png`、`artifacts/desk-monitor.png`、`artifacts/os-1440.png`。

## 全站效果（G）

| ID | 狀態 | 驗證 | 差異／限制 |
| --- | --- | --- | --- |
| G1 | 已驗證 | Lenis 使用集中參數；首頁瀏覽器測試通過 | 手機使用原生捲動，減少動畫時關閉 |
| G2 | 已驗證 | 頁面淡入樣式與三頁載入檢查通過 | 未單獨量測 300ms 曲線 |
| G3 | 已驗證（預設關閉） | `motion-utils` 單元測試確認預設關閉 | 開啟後的游標軌跡未另做視覺驗收 |
| G4 | 部分 | 首頁／正文有低透明度紅色聚光樣式 | 書桌頁沒有額外紅色聚光效果 |
| G5 | 已驗證 | 減少動畫、無 WebGL2、手機兜底測試全通過 | — |

## 首頁開場（H）

| ID | 狀態 | 驗證 | 差異／限制 |
| --- | --- | --- | --- |
| H1 | 已驗證 | 500vh、固定場景、四章字幕、姓名與收尾均可到達 | — |
| H2 | 已驗證 | 形態單元測試確認同一粒子 Buffer；桌面 4,000／低階 1,500 | 不以 headless FPS 推論真實裝置性能 |
| H3 | 已驗證 | 硬幣截圖已查看；金屬材質、LWF 紋理、滑鼠傾斜與淡出程式存在 | 未做逐幀重量感評分 |
| H4 | 部分 | 鏡頭視差與阻尼已接入 | 未建立指標移動前後的數值斷言 |
| H5 | 已驗證 | ScrollTrigger scrub；章節測試以前進、倒退與 `__seek()` 驗證 | — |
| H6 | 已驗證 | 各形態共享粒子數量與 Buffer；章節截圖已查看 | — |
| H7 | 已驗證 | 小世界圖、BFS、點擊播放與紅色感染測試通過；截圖已查看 | 是動畫演示，不是真實擠兌模擬結果 |
| H8 | 部分 | 48 柱陣、NAV 雙線、示例標注與資料 schema 測試通過 | 真實週報未配置；柱狀懸停提示沒有獨立自動化斷言 |
| H9 | 部分 | 曲面、小球與波紋截圖已查看 | 波紋目前以時間驅動，尚未把滑鼠位置映射為曲面振幅 |
| H10 | 已驗證 | 收尾形態單元測試與最終 CTA 狀態測試通過 | — |
| H11 | 已驗證 | 375px、減少動畫、無 WebGL2、初始化失敗均保留四格海報與正文，且不請求 3D | 採用圖片，不採用可選影片 |
| H12 | 部分 | 略過動畫、首次捲動隱藏提示、回頂恢復均有瀏覽器測試 | 四個章節圓點未逐一做點擊跳轉自動化 |

## 正文微交互（M）

| ID | 狀態 | 驗證 | 差異／限制 |
| --- | --- | --- | --- |
| M1 | 已驗證 | 桌面固定左欄、五個正文區段與 375px 無水平溢出測試通過 | — |
| M2 | 部分 | IntersectionObserver 與 32→64px 導航樣式已實作 | 未對每一節的高亮狀態逐一斷言 |
| M3 | 部分 | 卡片降透明度、當前卡片背景與箭頭位移 CSS 已實作 | 未做瀏覽器 hover 數值斷言 |
| M4 | 已驗證 | 進入視口 reveal 已接入；減少動畫時內容直接可見且有測試 | — |
| M5 | 已驗證 | 數字進入視口計數程式已接入；短視頻指標已由使用者補上真實數字（3 小時 → 15 分鐘） | — |
| M6 | 部分 | 文字連結下划线 transition 已實作 | 未做 hover 動畫自動化 |
| M7 | 已驗證 | 首頁中英文切換、HTML lang 與內容測試通過 | — |
| M8 | 部分 | 縮略圖 scale／opacity 樣式已備 | 目前項目未配置實際縮略圖，因此沒有最終素材可驗收 |

## 3D 書桌（D）

| ID | 狀態 | 驗證 | 差異／限制 |
| --- | --- | --- | --- |
| D1 | 部分 | 最短停留、20 秒 timeout 工具與載入失敗 Classic view 直達連結測試通過 | 視覺採 spinner，不是百分比與進度線 |
| D2 | 部分 | LOADING→IDLE→DESK→MONITOR、Escape 返回與 30 秒 idle 狀態機測試通過 | 尚未實作「鼠標移出螢幕 1 秒離開 MONITOR」 |
| D3 | 已驗證 | IDLE 慢速環繞保留；新增 root 輕微上下浮動並有瀏覽器斷言 | — |
| D4 | 部分 | OrbitControls 角度、距離與阻尼限制已配置 | 未自動化拖動手感的實機驗收 |
| D5 | 已驗證 | 可點物件 emissive（含群組子網格）、手型游標與跟隨指標的文字標籤；Playwright 對 monitor 做真實 raycast hover／click 斷言 | — |
| D6 | 已驗證 | 顯示器進入 MONITOR、同源 iframe 可操作；挖洞 renderOrder 有回歸斷言 | — |
| D7 | 已驗證 | 硬幣 3D 點擊翻轉標記與開啟 Run simulator 窗口均有瀏覽器測試 | 模擬器本身仍顯示開發中退路 |
| D8 | 已驗證 | 筆記本 3D 點擊開教育窗口並接受同源訊息 | — |
| D9 | 部分 | 點擊咖啡杯開 Contact，點擊時熱氣加速 | 尚未把懸停熱氣 ×2 單獨接入 hover 狀態 |
| D10 | 已驗證 | 台燈 3D 點擊開關與畫面 `data-lamp` 狀態測試通過（群組 raycast 向上解析已修復） | 目前用燈光強度，不是雙烘焙貼圖 |
| D11 | 已驗證 | soft-light 噪點層與 0.12 不透明度存在；書桌截圖已查看 | — |
| D12 | 部分 | 底部死的音效按鈕已移除（從不產生聲音）；config 保留 | 不實作聲音，footer 只留 Classic view＋語言切換 |

**模型狀態（2026-11-29）：**`public/models/desk.glb` 已由 `scripts/build-desk-model.py` 程序化生成（54.1 KiB、1,004 面、74 節點，遠低於 5 MB／10 萬面預算），完整保留 `desk`、`monitor`、`screen_anchor`、`hit_coin`、`hit_notebook`、`hit_mug`、`steam_anchor`、`hit_lamp`、`cam_idle`、`cam_desk`、`cam_monitor` 命名，座標比例沿用 `placeholder.js`；manifest 指向 `desk.glb`，`tests/desk.spec.js` 斷言 `__DESK_MODEL_SOURCE__ === 'glb'`，載入、點擊、截圖均已驗證。本機無 Blender，模型以 Python 直接寫 GLB（HANDOFF 允許的替代路線）；Cycles 雙烘焙貼圖與 Draco 壓縮仍**未驗證**。缺檔或載入失敗時仍回退原創佔位方塊。

## LWF-OS（O）

| ID | 狀態 | 驗證 | 差異／限制 |
| --- | --- | --- | --- |
| O1 | 已驗證 | 開機畫面出現並隱藏，桌面隨後可用 | — |
| O2 | 已驗證 | 8 個原創 SVG 圖標、LWF 桌布與固定比例畫布；截圖已查看 | — |
| O3 | 已驗證 | 雙擊與鍵盤 Enter 均能開窗；開窗動畫存在 | — |
| O4 | 已驗證 | 單一 app 單窗口、最小化、任務欄恢復、關閉測試通過 | — |
| O5 | 部分 | 窗口邊界與 z-index 有單元測試，瀏覽器焦點測試通過 | 未自動化完整拖動軌跡 |
| O6 | 部分 | 任務欄、語言切換與香港時區時鐘已接入 | 未做長時間走時與跨日測試 |
| O7 | 已驗證 | help、未知命令、clear、lang、`sudo hire-eric` 與禁止任意執行測試通過 | — |
| O8 | 已驗證 | About／Experience／Projects／Contact 共用內容；PDF embed、週報 iframe（嵌入真實本地週報 `/report/index.html`）與模擬器退路均無失敗 embed | 週報目前手動複製自 `quant-factor-weekly/reports/`，待 M1 每週 workflow 自動更新；模擬器產品尚未接入 |

## 內容與 Agent 接口驗收

- Project／Experience 的雙語唯一來源為 `src/content/content.json`。
- `src/content/content.schema.json` 提供機器可讀 schema；內容與 schema 單元測試通過。
- `docs/content-authoring.md` 提供新增模板；`AGENTS.md` 提供架構、風格、動效、消息與 GLB 接口。
- 新增視覺效果前必須先給使用者 2–3 個可比較方案，選定後再實作。
- 空 LinkedIn、空項目 URL 與未知真實指標不得編造；示例數據不得冒充真實研究成果。

## 尚未由本地證據覆蓋

1. **未驗證** GitHub 推送、线上 Pages 與 GitHub Actions 實際運行。
2. **未驗證** 真實手機／桌機 FPS、Lighthouse 分數與長時間記憶體表現。
3. **部分** `desk.glb` 為 Python 程序化生成（非 Blender 製作），已實測載入；Cycles 烘焙貼圖與 Draco 未驗證。
4. 真實因子指標、LinkedIn、項目圖片與兩個外部產品仍需提供者補齊後再驗收。

## 2026-11-29 Mint 首頁整合驗收

- **已驗證** `npm test`：22/22 通過；`npx playwright test`：25/25 通過（含 Mint 材質、幣緣、48 線框、淡出透明、hover tooltip 斷言）；`npm run build` 成功（既有主 chunk >500 kB 警告不變）。
- **已驗證** 親自查看截圖：`artifacts/home-1440.png`（LWF 橫向、無背面穿透）、`hero-network.png`、`hero-bars.png`、`hero-surface.png`、`home-768.png`（`layoutWorld()` 依寬高比縮放，幣緣不再遮擋標題）、`home-375.png`（靜態海報無溢出）。
- **已驗證** 修改範圍僅 Hero 五檔＋文檔；書桌、LWF-OS、正文未動；未 commit、未推送、未發布。
- **未驗證** 真實裝置 FPS 與長時間記憶體；真實指標與 LinkedIn 待提供者補齊。

## 2026-11-29 書桌 UX 改造與 GLB 模型驗收

- **已驗證** `npm test` 22/22、`npx playwright test` 25/25、`npm run build` 成功（全量最終重跑）。
- **已驗證** 書桌底部 `.desk-tools` 工具列與 `.desk-sound` 死按鈕已移除；互動全部回歸 3D 物件，`tests/desk.spec.js` 改以真實 raycast 投影座標點擊 monitor／coin／notebook／mug／lamp 驗證；footer 只剩 Classic view＋語言切換（有斷言）。
- **已驗證** hover 標籤改為跟隨指標（金框深底）；狀態離開 DESK 時自動隱藏；截圖 `artifacts/desk-1440.png`、`desk-monitor.png` 已親自查看。
- **已驗證** 修復 `hit_lamp` 群組從不可點：`pick()` 改遞迴相交並向上解析至命名命中節點。
- **已驗證** report app 改 iframe 嵌入真實週報 `public/report/index.html`（來源 `quant-factor-weekly` 2026-11-29 本地 pipeline 輸出，26 KiB 自包含）；Playwright 斷言 iframe src 與報告標題「美股因子周报」。
- **已驗證** education 補入 CV 真實內容（中英）：HKCC CGPA 3.82、Dean's List 2025/26 兩學期、全部 ≥ A- 課程清單；HKUST 學位名稱修正為 CV 原文「Industrial Engineering and Decision Analytics」。
- **已驗證** `public/models/desk.glb` 程序化生成並實測載入（見上方「模型狀態」）；`scripts/capture-hero.mjs` 同步改為 3D 點擊進入 MONITOR。
- **未驗證** Blender 烘焙貼圖、Draco、真實裝置 FPS；未 commit、未推送、未發布。
