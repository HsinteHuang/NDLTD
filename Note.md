# 工作進度與對話交接紀錄（Note.md）

**最後更新：2026-11-29 23:35（台灣時間 UTC+8）**

## 目前專案狀態

- **專案定位**：NDLTD 下載控制台（構想原型），目前仍為**純靜態前端示意與系統架構規劃**，尚未開發 Node.js 後端與 `playwright-core` 自動化程式。
- **Git 分支**：`main`（與 `origin/main` 同步）。
- **檔案清單**：
  - `README.md`：構想說明、功能規劃與安全原則
  - `index.html`：控制台主介面靜態示意（含原生 `<dialog>` 提示視窗）
  - `user-guide.html`：構想說明網頁版
  - `ndltd-system-architecture.html`：系統構想架構圖（SVG）
  - `prototype.js`：勾選連動（學門、已取得清單、檢索結果）與提示視窗控制
  - `styles.css`、`navigation.css`：主畫面與導覽列樣式
  - `Note.md`：工作進度與交接紀錄（本檔）

## 今日完成項目（2026-11-29）

1. **檢查專案與目錄結構**
   - 確認為單層靜態原型專案，所有 HTML 頁面互相連結與靜態資源引用皆正常。

2. **依據 Google Chrome Modern Web Guidance 翻新原型**（Commit `6f092b8`）
   - **原生 `<dialog>` 取代自製 Modal**：
     - [index.html](index.html) 將 `div#proto-toast-backdrop` 改為原生 `<dialog id="proto-toast-dialog" class="modal-dialog" closedby="any">`，搭配 `<form method="dialog">` 與 `autofocus` 關閉按鈕，交由瀏覽器處理 Top-layer、背景 `inert`、`Esc` 關閉與焦點還原。
     - [styles.css](styles.css) 改為 `dialog.modal-dialog`、`dialog.modal-dialog:modal` 與 `dialog.modal-dialog::backdrop`（含微霧模糊背景與 `overscroll-behavior: contain` + `overflow: hidden` 防止背景捲動穿透）。
     - [prototype.js](prototype.js) 重構為 ES6+ 語法，改用 `dialog.showModal()`，並加上不支援 `closedBy` 屬性瀏覽器的點擊背景關閉漸進增強備援。
   - **結構補全**：[ndltd-system-architecture.html](ndltd-system-architecture.html) 補齊 `<head>` 與 `<body>` 標籤，並對齊 `.prototype-nav-row` 導覽樣式。
   - **驗證**：`node --check prototype.js` 與 `npx --yes modern-web-guidance@latest legacy-scan` 皆通過（`0 findings`）。

3. **於頁面底部加上更新日期時間**（Commit `1626c25`）
   - 在 `index.html`、`user-guide.html`、`ndltd-system-architecture.html` 的 `<footer>` 皆加上 `最後更新：2026-11-29 23:27（台灣時間 UTC+8）` 並推送至 `origin/main`。

## 下次對話接續建議

- 若要繼續強化靜態原型，可考慮：
  - 讓 `index.html` 的「送出檢索式預覽」字串隨關鍵字輸入與學門勾選即時連動。
  - 讓「已取得論文清單」的篩選按鈕與搜尋欄具備示範性的前端篩選互動。
- 若準備進入實際開發階段，可開始規劃 Node.js 本機伺服器（綁定 `127.0.0.1`）與 `playwright-core` 驅動 Edge 的專案骨架。
