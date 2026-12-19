# NCKU Alumni AI 實戰課・課後問卷

「成大校友 AI 實戰第一堂課：打造你的專屬 AI 助理」的課後問卷前端。頁面放在 GitHub Pages，答案直接送進 Google 表單，回覆可以連到 Google 試算表檢視。

線上版：<https://maxdoit.com/ncku-alumni-ai-course-survey/>

純 HTML、CSS、vanilla JS，沒有建置步驟。

## 運作方式

頁面用 `fetch`（`mode: 'no-cors'`）把答案 POST 到 Google 表單的 `formResponse` 端點，欄位名稱是每一題的 `entry.XXXX`。Google 不回 CORS 標頭，所以前端讀不到回應內容，只要請求送出就顯示感謝頁。

| 檔案                         | 用途                                                         |
| ---------------------------- | ------------------------------------------------------------ |
| `index.html`                 | 頁面骨架，所有資源以 `?v=` 版本號載入                        |
| `style.css`                  | 樣式、動畫（支援 `prefers-reduced-motion`）                  |
| `questions.js`               | 題目定義（前端畫面用），`other` 為「其他」選項           |
| `illustrations.js`           | 插圖，`window.SURVEY_ART[welcome / 題目 key / thanks]` SVG 字串 |
| `config.js`                  | Google 表單的送出網址與每題的 entry ID                       |
| `app.js`                     | 一頁一題流程、進度、驗證必填、暫存（sessionStorage）、送出   |
| `apps-script/create-form.gs` | 一鍵建立對應的 Google 表單並印出 entry ID                    |

問卷流程是開場、16 題、感謝頁，一頁一題。單選與量表點選後 350ms 自動下一題，鍵盤操作不會自動前進；最後一題一律按「送出問卷」才送出。填到一半重整會從 sessionStorage 恢復，送出成功後清除。

`config.js` 的 `formActionUrl` 空白時是預覽模式：送出只在瀏覽器 console 印出資料，不會寫入任何地方。

## 接上 Google 表單

1. 打開 <https://script.google.com>，新增專案，貼上 `apps-script/create-form.gs` 的全部內容。
2. 執行 `createSurveyForm`，第一次會要求授權建立表單，按允許。
3. 到「執行紀錄」複製 `CONFIG` 那段 JSON，把 `formActionUrl` 和 `entries` 貼進 `config.js`。
4. 到表單編輯頁 →「回覆」→「連結至試算表」，之後回覆會自動進試算表。
5. commit 並 push，GitHub Pages 更新後用手機實際填一次，確認試算表有出現這筆。

## 修改題目

`questions.js` 和 `apps-script/create-form.gs` 的題目要同步：key、順序、選項文字都要一字不差，否則 Google 表單會拒收該題答案。改完題目要重新建立表單（或在表單手動改），再更新 `config.js` 的 entry ID。

每個題目 key 在 `illustrations.js` 要有對應的 `SURVEY_ART[key]` 插圖（沒有就不顯示插圖）。單選題要用 Google 表單內建的「其他」時，在題目加 `other: '選項文字'`，選了會出現填寫欄。

改版後要把 `index.html` 內所有資源（`style.css`、`config.js`、`questions.js`、`illustrations.js`、`app.js`）的 `?v=` 一起換成新版本號（目前 `20261219c`），避免 CDN 快取舊檔。

## 本機預覽

```sh
python3 -m http.server 8000
```

打開 <http://localhost:8000>。
