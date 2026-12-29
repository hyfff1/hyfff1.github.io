> 2026-12-29：首頁文字改在 `src/content/home.js`，項目頁改在 `src/content/cases.js`（見 README 的「Where to change things」）。下文的 `content.json` 只供 3D 書桌與 LWF-OS 使用，姓名、郵箱、連結仍從它讀取。

# 新增 Project 與 Experience

## 唯一入口

編輯 `src/content/content.json` 的 `en` 與 `zh`。首頁和 LWF-OS 都讀同一份資料，不要在其他文件重複貼內容。

機器可讀欄位契約位於 `src/content/content.schema.json`；核心欄位由 `tests/content-schema.test.js` 自動檢查。

## Project 模板

在 `projects.items` 末尾加入，兩種語言的順序必須相同：

```json
{
  "tag": "Data systems",
  "title": "Your project title",
  "problem": "What decision or repeated problem does this address?",
  "approach": "What did you build, and which method makes it testable?",
  "metrics": [
    { "label": "Verified outcome", "value": "[待填]" }
  ],
  "tech": ["Python", "SQLite"],
  "url": "",
  "image": ""
}
```

| 欄位 | 規則 |
| --- | --- |
| `tag` | 短分類，例如 Quantitative research、Data systems |
| `title` | 項目全名，中英文可各自自然表達 |
| `problem` | 先說問題，不先堆技術 |
| `approach` | 方法、本人工作、可檢驗性與限制 |
| `metrics` | 至少一個 `{ label, value }`；真實未知值用 `[待填]` |
| `tech` | 至少一項；只列實際使用的技術 |
| `url` | 公開 HTTPS 連結；沒有則留空，不能猜 GitHub 地址 |
| `image` | `/img/project-name.webp`；沒有則留空 |

`value` 若是純數字，首頁會執行 M5 數字動畫；`2h → 10min`、百分比、`[待填]` 等保持文字。若希望百分比也動畫，需另寫測試與修改 renderer，不要假設已支持。

首個 Project 下方會顯示研究免責聲明，因此保持真實的量化研究項目在第一位。

## Experience 模板

```json
{
  "date": "Oct 2026",
  "type": "Research assistant",
  "title": "Your verified experience",
  "bullets": [
    "What you personally did and how.",
    "Evidence, scale, or result; use [待填] when not verified."
  ]
}
```

- `date`：已本地化的顯示文字，不要求機器日期格式。
- `type`：短類型或工作模式。
- `title`：組織與角色／項目名。
- `bullets`：至少一條，建議 2–3 條；避免空泛形容詞。

## 圖片

- 推薦 WebP，寬高比約 800:420；首頁已有 lazy loading 與固定尺寸屬性。
- 圖片放 `public/img/`，文件名用小寫 kebab-case。
- 加入圖片後實際查看桌面與手機，不用圖片代替 Problem／Approach／Results 文字。

## 完成檢查

```bash
npm test
npx playwright test tests/home.spec.js tests/os.spec.js
npm run build
```

另外人工確認：中英文切換、首頁新卡片、OS Projects／Experience 窗口、無效連結不存在、375px 無水平溢出。

## 需要改程式碼的情況

新增數組項目不需要改程式碼；新增欄位、改卡片結構、增加新 OS 應用或新增動畫則需要。先更新 Schema 與測試，再改 `src/home/render.js`、`src/os/apps.js` 和相應樣式。
