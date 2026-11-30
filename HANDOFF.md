# 交接說明 — LWF 個人網站（給下一位 Agent）

最後更新：2026-11-29 23:10（補齊驗收缺口後）。**先讀 `AGENTS.md`（最高規則），再讀本文件。**

## 0. 倉庫與分支狀態（2026-11-29 晚核對）

- 正式站：`D:\用户文件\桌面\hyfff1.github.io`，分支 `redesign`。**git 實際狀態**：`redesign`、`main`、`origin/main`、`origin/redesign` 都指向 `d7c9812`（Mint 首頁、書桌改造、真實 CV 已提交並推送；倉庫有 `deploy.yml`，線上很可能已自動部署，**我沒有去線上確認**）。
- 2026-11-30：使用者要求發布，修改已 commit 並推送（含 3D Desk 黑屏修復、中文簡歷 `_CN.pdf` 為英文版的簡體中文翻譯）。
- 原型專案：`D:\用户文件\桌面\homepage-3d-studies`（Mint／Atlas／Flux，已選 **Mint**，勿再改）。
- 因子倉庫：`D:\用户文件\桌面\quant-factor-weekly`（純本地研究用，勿推送）。
- **環境提醒**：設備 VM 的 `node_modules` 是 Windows 版、沒有瀏覽器且下載被擋，不能在那裡跑 `build`／Playwright；本次驗證在雲端容器完成，請在本機再跑一次完整檢查。

## 0.5 2026-11-29 晚完成（詳見 `docs/acceptance.md` 末節）

- 補齊缺口：H9 鼠標起伏、D1 百分比進度、D2 移出屏幕 1 秒回 DESK、D9 懸停熱氣 ×2、G4 書桌聚光、M8 項目縮略圖（真實週報截圖）、M6 下劃線方向修正。
- 補自動化測試：H4／H9／H12／M2／M3／M6／M8／G4／D1／D2／D9／O5／O6，另有「真實鼠標操作 MONITOR 屏幕」。
- 修了兩個真 bug：scrub 補間停止滾動後不更新（點章節圓點進度卡住）；MONITOR 時 3D 畫布擋住屏幕。
- 按使用者要求刪除了台燈點擊的瀏覽器測試（不穩定；台燈功能本身未動）。
- **使用者決定不做 M1（因子週報自動更新）**，下方第 5 節保留僅作參考，勿主動開工。

## 1. 已完成（本機驗證過）

### Mint 首頁 3D（方向已定，勿重做）
- 參數與檔案清單見 git diff；重點：程序化金幣（1024px 紋理、MeshPhysicalMaterial＋clearcoat、雙 Torus 幣緣）、分章運鏡 `cameraDistance()`、48 柱體線框、`layoutWorld()` 依寬高比縮放（修 768px 遮擋）、粒子 NormalBlending。
- 完整驗證通過一次：Node 22/22、Playwright 25/25、build 成功；截圖（1440/768/375、四章）已親自查看。

### CV 真實內容已填入（來源 `D:\用户文件\桌面\personal information\LamWanFung_CV.docx`）
- `identity.linkedin`（中英）= `https://www.linkedin.com/in/ericlam688`。
- Non-JUPAS bullets：約 20,000 條 Telegram 記錄（2021–2026）；顧問人數 CV 沒給 → 改寫成不帶數字的誠實版本。
- 項目指標（projects.items[0].metrics，中英）：
  - 樣本外平均 IC（最佳因子 vol_60）= `+0.058`
  - 全樣本 IR（低波動因子）= `0.99`
  - 樣本外組合 vs VOO = `+33.4% vs +27.5%`
  - 來源：本地跑 `quant-factor-weekly/run_weekly.py`（2026-11-29 成功，63 股＋VOO、5 年）。注意**全樣本組合 18.6% 略跑輸 VOO 19.2%**，卡片用的是樣本外區間（2025-04→2026-11，Sharpe 2.03、最大回撤 -8.7%），標籤已如實標「樣本外」。
- 短視頻「X→Y 分鐘」CV 沒有數字 → **仍是 `[待填]`**，等使用者提供。
- `src/home/render.js` 加了 LinkedIn 圖標（socials 行）與聯絡區按鈕；`src/os/apps.js` 聯絡 app 加 LinkedIn。空值時自動不渲染。

### 測試現狀
- 2026-11-29 全量最終重跑：`npm test` 22/22、`npx playwright test` 25/25、`npm run build` 成功。

## 2. 書桌頁 UX 改造（✅ 2026-11-29 完成並驗證）

- 底部 `.desk-tools` 工具列與 `.desk-sound` 死按鈕已從 `src/desk/main.js`／`styles.css` 移除；footer 只剩 Classic view＋語言切換；`content.json` 的 `desk.sound`、`os.reportUnavailable` 文案同步刪除。
- hover 標籤 `.desk-hover` 改為跟隨指標（金框深底），狀態離開 DESK 自動隱藏；`DeskScene.onHover` 現在帶指標座標。
- **順帶修了一個真 bug**：`hit_lamp` 是 Group，`pick()` 原本非遞迴 raycast 永遠打不到它（舊工具列按鈕繞過了 raycast）。已改為遞迴相交＋向上解析命名節點，hover 發光也 traverse 子網格。
- report app 改 iframe 嵌入真實週報：`quant-factor-weekly` 的 2026-11-29 報告已複製到 `public/report/index.html`（自包含，26 KiB），`apps.js` 用 `/report/index.html`（注意：Vite dev 不解析目錄 index，`/report/` 會回退到 SPA 首頁，必須寫完整檔名）。以後由 M1 每週 workflow 更新此檔。
- education 已補 CV 真實內容（中英 `degree` 字串，未改 schema）：HKCC「with Distinction、CGPA 3.82、Dean's List 2025/26 兩學期、全部 ≥ A- 課程清單」；HKUST 學位名修正為 CV 原文「Industrial Engineering and Decision Analytics」。
- 測試已更新到新行為：`tests/desk.spec.js` 用投影座標真實點擊 3D 物件（OrbitControls maxDistance 會鉗位相機，所以等待方式是「相機位置穩定」而不是到達 marker）；`tests/os.spec.js` 斷言 report iframe src＋報告標題。

## 3. 書桌模型（✅ 2026-11-29 完成，走 Python GLB 路線）

- 本機無 `blender` 命令也無 bpy → 按本文件原計劃的替代路線：`scripts/build-desk-model.py` 純 Python 直接寫 GLB（無第三方依賴），輸出 `public/models/desk.glb`（54.1 KiB、1,004 面、74 節點）。
- 合約全保留：`desk`、`monitor`、`screen_anchor`、`hit_coin`、`hit_notebook`、`hit_mug`、`steam_anchor`、`hit_lamp`、`cam_idle`、`cam_desk`、`cam_monitor`；座標比例照搬 `src/desk/placeholder.js`；hit 物件用獨立材質實例避免 hover 發光互相污染；`hit_coin` 保留節點 z 旋轉讓翻轉動畫語義不變。
- `public/models/desk-manifest.json` 已指 `desk.glb`；`model-loader.js` 載入後會幫 mesh 開 castShadow／receiveShadow；缺檔／失敗仍回退佔位方塊。
- 已實測：`tests/desk.spec.js` 斷言 `__DESK_MODEL_SOURCE__ === 'glb'`，全部 3D 點擊流程通過；`artifacts/desk-1440.png`、`desk-monitor.png` 已親自查看。
- 進階項未做（如要繼續）：Blender 重製＋Cycles 雙烘焙貼圖（baked_on／baked_off）、Draco 壓縮。重新生成模型只需 `python scripts/build-desk-model.py`。

## 4. 使用者的待辦（Agent 做不了，回覆時提醒）

- **郵箱＝手機號**：使用者已決定繼續用 `ab62211669@gmail.com`（2026-11-29 確認，網站本來就已是此郵箱，無需改動）。如日後換新郵箱，需一次過更新 `content.json`（identity.email、os.terminal.contact）＋CV＋GitHub。
- ~~短視頻製作時間 X→Y 分鐘~~：✅ 使用者已提供「3 小時 → 15 分鐘」，已填入中英 content.json；全站 `[待填]` 已清零。
- 是否合併 `redesign` → `main` 發布（由使用者決定時機）。

## 5. M1 因子週報自動更新（文件最推薦的加分項，未做）

- Hero H8 的 live 資料需要 `summary.json` 格式：`{"updated":"YYYY-MM-DD","scores":[{"ticker","score"}],"nav":[{"date","portfolio","voo"}]}`。**現有 pipeline 輸出的 JSON 沒有 scores/nav 欄位**——需要在 pipeline 加 export（从 backtest 的每週 NAV 與最新因子得分），不要編數據。
- workflow：`.github/workflows/weekly.yml`（cron 週六 UTC 02:00）、補 `requirements.txt`（至少 pandas）、Pages 來源設 `/docs`；首次手動觸發驗證 Yahoo Finance 在雲端能跑。這些要使用者確認後在 GitHub 操作。

## 6. 工作方式與地雷（沿用）

- 完成前：`npm test && npx playwright test && npm run build`；視覺改動再 `node scripts/capture-hero.mjs` 並親自看 `artifacts/`。書桌改動跑 `npx playwright test tests/desk.spec.js tests/os.spec.js`。
- Three.js 只能從 `HeroScene.js`／`DeskScene.js` 動態 import；375px／減少動畫／無 WebGL2 保持完整靜態內容。
- 新增 Project／Experience 只改 `src/content/content.json`（中英同位置），見 `docs/content-authoring.md`。
- `window.__seek(p)` 直達首頁進度；`tests/hero-chapters.spec.js` 的 `worldX=1.05` 斷言依賴 Playwright 預設 viewport。
- 更新 `docs/acceptance.md` 用實際數字，分「已驗證／部分／未驗證」。
- **簡歷 PDF（2026-11-29 起）**：`public/resume/LAM_Wan_Fung_Resume_EN.pdf`／`_CN.pdf` 是使用者的真實 CV（`personal information\LamWanFung_CV.docx` 修正學位名後用 Word 轉 PDF；CV 是英文，CN 檔名暫為同一 PDF）。**勿跑 `scripts/generate_resumes.py`**，它會用 content.json 精簡版覆蓋真實 CV。
- **學位名以使用者口徑為準：Decision Analytics**（CV 原稿寫 Industrial Engineering and Decision Analytics 是筆誤，2026-11-29 使用者確認）。
- 預覽：由客戶端管理，回覆放 `D:\用户文件\桌面\hyfff1.github.io` ＋ `[個人網站](http://localhost:7100/)`；不要留下自己啟動的 dev server。
