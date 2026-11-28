# LWF Portfolio — Agent 開發指南

這份文件給第一次接手本倉庫的 Agent。先讀這裡，再讀 `docs/superpowers/specs/2026-11-28-personal-site-redesign-design.md`、`docs/motion-spec.md` 與 `docs/acceptance.md`。

## 1. 已確定的產品方向

- `/`：500vh 四章 3D 開場「錢 → 人 → 數據 → 決策」，之後是左右分栏正文。
- `/desk/`：原創低多邊形書桌，顯示器嵌入 `/os/`。
- `/os/`：固定 1280×1024 邏輯畫布的雙語桌面系統。
- 手機、減少動畫、無 WebGL2：不下载 3D，直接閱讀完整內容。
- 永久保留 Classic view；資訊不能只能藏在 3D 或動畫裡。

新增視覺效果時，先向使用者提供 2–3 個可比較方案，說明效果、效能、互動與維護成本，得到選擇後再實作。不要自行改變已確定的整體方向。

## 2. 常用命令

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 4173
npm test
npx playwright test
npm run build
```

已驗證環境：Node.js 24.21.0。Playwright 首次使用需 `npx playwright install chromium`。

## 3. 架構與職責

| 位置 | 職責 | 不應做什麼 |
| --- | --- | --- |
| `src/content/content.json` | 中英文唯一內容來源 | 不寫 HTML、不放密钥 |
| `src/content/content.schema.json` | Project／Experience 機器可讀接口 | 不自行改欄位而不更新測試 |
| `src/config/motion.js` | G/H/M/D/O 動效參數與開關 | 不散落硬編碼時長 |
| `src/shared/` | 雙語、靜態能力檢測 | 不依賴 Three.js |
| `src/hero/` | 首頁 3D、粒子、數據回退 | 不複製正文文案 |
| `src/home/` | 正文渲染與微互動 | 不另存 Project／Experience |
| `src/desk/` | 書桌、機位、CSS3D、模型接口 | 不處理 OS 應用內容 |
| `src/os/` | 窗口 store、應用、終端 | 不仿冒第三方作業系統 |
| `public/` | 公開靜態資源 | 不放私密文件 |
| `tests/` | Node 單元測試與 Playwright 驗收 | 不以截圖代替行為斷言 |

Three.js 只能從 `HeroScene.js`、`DeskScene.js` 的動態 import 鏈進入。不要在共享入口或靜態檢測模組中靜態引用 Three.js，否則手機會下載 3D。

## 4. 新增 Project／Experience

正常情況只改 `src/content/content.json`，中英文相同數組位置各新增一項。首頁與 LWF-OS 會自動渲染，不需要改 JavaScript。

- 先讀 `docs/content-authoring.md` 和 JSON Schema。
- 中英文順序一致，必填欄位完整。
- 未知真實數字寫 `[待填]`，沒有連結寫空字串 `""`。
- 不編造成果、客戶、流量、報酬、IC、IR、年份或 LinkedIn。
- 圖片放 `public/img/`，用 `/img/name.webp`；沒有圖片則 `image: ""`。
- 新增後至少跑 `npm test`、`npx playwright test tests/home.spec.js tests/os.spec.js`。

若要新增欄位而不是新增項目，必須同步更新 Schema、首頁 renderer、OS renderer、雙語內容及測試，並向使用者說明遷移影響。

## 5. 視覺與元件規則

- 首頁正文：暖白 `#f6f5f2`、墨色 `#171717`、紅色 `#e5484d`、襯線大標題、等寬標籤。
- 3D 開場：深綠黑 `#111311`、米白 `#f3f0e9`、金色 `#d9b46a`、紅色 `#e5484d`。
- 書桌：深橄欖、木色、金屬與暖光；維持原創方塊／低多邊形語言。
- LWF-OS：紙張色、灰綠、原創線性 SVG 圖標；不使用 Windows／macOS 商標或仿冒界面。
- 使用現有 CSS 類：`.section`、`.item`、`.project-item`、`.metrics`、`.tech-list`、`.text-link`、`.button`。
- 可點擊區域至少 44×44px；保留 `:focus-visible`；375px 不得水平溢出。
- 內容優先，不用動畫遮蓋正文，不讓裝飾降低文字對比度。

## 6. 動效規則

所有動效先看 `docs/motion-spec.md`，參數集中在 `src/config/motion.js`。

- G1–G5：全局；H1–H12：首頁；M1–M8：正文；D1–D12：書桌；O1–O8：OS。
- 不要為一個小效果引入新動畫框架。
- `prefers-reduced-motion` 必須關閉動畫並保留全部內容。
- 首頁使用同一粒子 Buffer；形態切換需支持向前、向後與 `__seek()`。
- 渲染循環在不可見時暂停；WebGL 資源在 `dispose()` 釋放。
- 不用 headless 截圖 FPS 宣稱真實裝置性能。

## 7. 窗口、終端與同源消息

- `createWindowStore()`：`open(app)`、`close(app)`、`minimize(app)`、`focus(app)`。
- 同一 app 只有一個窗口；焦點提升 z-index；拖動限制在 1280×960 可用區域。
- `executeCommand(command)` 只識別白名單命令，永不 `eval`。
- 書桌 → OS：`{ type: 'open', app: 'education' | 'contact' }`。
- OS → 書桌：`{ type: 'pointer' }`、`{ type: 'escape' }`。
- 消息只發往 `location.origin`，接收時驗證 origin；書桌還驗證 `event.source`。
- 新 app 需加入 `WINDOW_APPS`、`content.json` 的 `os.apps` 和 `renderApp()`；若要桌面圖標，再加入 `APP_ORDER` 與 `appIcon()`。

## 8. GLB 模型接口

目前只有原創程序化佔位模型，沒有聲稱完成 Blender 模型。

1. 把模型放到 `public/models/desk.glb`。
2. 在 `public/models/desk-manifest.json` 設 `"desk": "desk.glb"`。
3. 模型保留 `desk`、`monitor`、`screen_anchor`、`hit_coin`、`hit_notebook`、`hit_mug`、`steam_anchor`、`hit_lamp`、`cam_idle`、`cam_desk`、`cam_monitor` 名稱。
4. 座標與比例以現有 `src/desk/placeholder.js` 為參考；屏幕比例 1280:1024。
5. 缺失物件、載入失敗會回退佔位模型；只有實際 GLB 測試後才能把驗收標為通過。

## 9. 完成前檢查

- 先重現問題並寫失敗測試，再做最小修復。
- `npm test && npx playwright test && npm run build` 全通過。
- 檢查 375、768、1440px 與中英文。
- 無未處理 console error、非預期 404、水平溢出或死按鈕。
- 更新 `docs/acceptance.md`，區分「已驗證」「部分」「未驗證」。
- 不把本地構建成功說成已上线；未獲明確要求，不推送、不合併、不發布。
