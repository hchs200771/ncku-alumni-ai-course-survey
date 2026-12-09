# NCKU Alumni AI 實戰課・課後問卷

「成大校友 AI 實戰第一堂課：打造你的專屬 AI 助理」的課後問卷前端。頁面放在 GitHub Pages，答案直接送進 Google 表單，回覆可以連到 Google 試算表檢視。

線上版：<https://hchs200771.github.io/ncku-alumni-ai-course-survey/>

純 HTML、CSS、vanilla JS，沒有建置步驟。

## 運作方式

頁面用 `fetch`（`mode: 'no-cors'`）把答案 POST 到 Google 表單的 `formResponse` 端點，欄位名稱是每一題的 `entry.XXXX`。Google 不回 CORS 標頭，所以前端讀不到回應內容，只要請求送出就顯示感謝頁。

| 檔案                         | 用途                                         |
| ---------------------------- | -------------------------------------------- |
| `questions.js`               | 題目定義（前端畫面用）                       |
| `config.js`                  | Google 表單的送出網址與每題的 entry ID       |
| `app.js`                     | 畫出題目、驗證必填、送出                     |
| `apps-script/create-form.gs` | 一鍵建立對應的 Google 表單並印出 entry ID    |

`config.js` 的 `formActionUrl` 空白時是預覽模式：送出只在瀏覽器 console 印出資料，不會寫入任何地方。

## 接上 Google 表單

1. 打開 <https://script.google.com>，新增專案，貼上 `apps-script/create-form.gs` 的全部內容。
2. 執行 `createSurveyForm`，第一次會要求授權建立表單，按允許。
3. 到「執行紀錄」複製 `CONFIG` 那段 JSON，把 `formActionUrl` 和 `entries` 貼進 `config.js`。
4. 到表單編輯頁 →「回覆」→「連結至試算表」，之後回覆會自動進試算表。
5. commit 並 push，GitHub Pages 更新後用手機實際填一次，確認試算表有出現這筆。

## 修改題目

`questions.js` 和 `apps-script/create-form.gs` 的題目要同步：key、順序、選項文字都要一字不差，否則 Google 表單會拒收該題答案。改完題目要重新建立表單（或在表單手動改），再更新 `config.js` 的 entry ID。

## 本機預覽

```sh
python3 -m http.server 8000
```

打開 <http://localhost:8000>。
