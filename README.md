# LAM Wan Fung (Eric) — Portfolio

以「錢 → 人 → 數據 → 決策」為主線的雙語個人網站，包含 3D 首頁、互動書桌與原創 LWF-OS 桌面系統。

## 本地運行

```bash
npm install
npx playwright install chromium
npm run dev
```

Vite 會顯示本地地址；正式預覽卡由 Kimi Work 啟動。已驗證 Node.js 24.21.0。

```bash
npm test                 # Node 單元測試
npx playwright test      # Chromium 行為與響應式測試
npm run build            # 三頁面生產構建到 dist/
```

## 三個入口

| 路由 | 內容 |
| --- | --- |
| `/` | 500vh 四章粒子故事、雙語正文、項目與中英文 PDF 簡歷 |
| `/desk/` | 原創程序化 3D 書桌、五種物件互動、CSS3D 顯示器 |
| `/os/` | 開機畫面、八個應用圖標、可拖動窗口、終端、香港時鐘 |

手機、`prefers-reduced-motion` 或無 WebGL2 時，首頁顯示完整四格海報與正文；書桌在 Three.js 下載前轉到 `/#about`。

## 內容維護

**正常新增 Project／Experience 只改 `src/content/content.json`。** 首頁和 LWF-OS 自動共用新內容。

- 接口：`src/content/content.schema.json`
- 教學與模板：`docs/content-authoring.md`
- Agent 完整規則：`AGENTS.md`
- 動效參數：`src/config/motion.js` 與 `docs/motion-spec.md`

未知真實指標保留 `[待填]`；空 LinkedIn／項目 URL 不得編造。內容是受信任的純文字配置，不接受 HTML。

## 數據與退路

真實因子來源在 `public/data/factor-source.json` 的 `remote` 欄位配置，例如 `{ "remote": "https://example.com/summary.json" }`。`remote` 為 `null` 時直接使用 `public/data/factor-sample.json`，不發出猜測的週報請求；配置後則真實來源優先，失敗時回退示例。示例始終明確標示「Sample data／示例數據」，不是實盤或真實研究成果。

LWF-OS 的週報與穩定幣模擬器在對應產品未接入時顯示可用退路，不嵌入會產生 404 的地址。

## 書桌模型替換

目前使用 `src/desk/placeholder.js` 生成的原創佔位模型，**沒有附帶 Blender 製作的 GLB**。

未來模型放 `public/models/desk.glb`，並在 `public/models/desk-manifest.json` 設：

```json
{ "desk": "desk.glb", "draco": null }
```

必須保留 `desk`、`monitor`、`screen_anchor`、`hit_coin`、`hit_notebook`、`hit_mug`、`steam_anchor`、`hit_lamp`、`cam_idle`、`cam_desk`、`cam_monitor`。模型載入器在缺失物件或下載失敗時回退原創場景。真實 GLB 尚未驗證。

## 原創素材

- `scripts/generate-assets.py`：四格靜態海報與 1200×630 Open Graph 圖。
- `scripts/generate_resumes.py`：中英文單頁 PDF 簡歷。
- `scripts/capture-hero.mjs`：啟動臨時服務、截取章節／書桌／OS，結束時關閉。

## 驗收與限制

2026-11-29 本地完整驗證：22 個 Node 單元測試、25 個 Chromium 瀏覽器測試全通過，三頁生產建置成功。最大 JavaScript chunk 為 597.99 kB（gzip 161.62 kB），有 >500 kB 警告但不構成建置失敗。

逐項狀態與差異詳見 `docs/acceptance.md`；截圖在 `artifacts/`。本地測試不等於线上部署；本文不宣稱已推送 GitHub、已运行线上 Actions、已測得真實設備幀率或 Lighthouse 分數。
