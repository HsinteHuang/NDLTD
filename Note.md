# 工作進度與對話交接紀錄（Note.md）

**最後更新：2026-11-30 00:02（台灣時間 UTC+8）**

## 目前專案狀態

- **專案定位**：NDLTD 下載控制台（構想原型），目前仍為**純靜態前端示意與系統架構規劃**，尚未開發 Node.js 後端與 `playwright-core` 自動化程式。
- **Git 分支**：`main`（與 `origin/main` 同步）。
- **檔案清單**：
  - `README.md`：構想說明、功能規劃與安全原則
  - `index.html`：控制台主介面靜態示意（含原生 `<dialog>` 提示視窗與 `<details>` 收合清單）
  - `user-guide.html`：構想說明網頁版
  - `ndltd-system-architecture.html`：系統構想架構圖（SVG）
  - `prototype.js`：勾選連動、檢索式預覽即時連動、已取得清單篩選與提示視窗控制
  - `styles.css`、`navigation.css`：主畫面與導覽列樣式
  - `Note.md`：工作進度與交接紀錄（本檔）

## 今日完成項目（2026-11-29）

1. **檢查專案與目錄結構**
   - 確認為單層靜態原型專案，所有 HTML 頁面互相連結與靜態資源引用皆正常。

2. **依據 Google Chrome Modern Web Guidance 翻新原型**（Commit `6f092b8`、`110d5ac`）
   - **原生 `<dialog>` 與 Top-layer 動畫**：
     - [index.html](index.html) 將提示視窗改為原生 `<dialog id="proto-toast-dialog" class="modal-dialog" closedby="any">`，搭配 `<form method="dialog">` 與 `autofocus`。
     - [styles.css](styles.css) 採用 `dialog.modal-dialog:modal` 與 `::backdrop`（`overscroll-behavior: contain` + `overflow: hidden`），並加入 `@starting-style`、`transition-behavior: allow-discrete`、`overlay` 過渡與 `prefers-reduced-motion` 支援。
     - [prototype.js](prototype.js) 重構為 ES6+，改用 `dialog.showModal()` 與不支援 `closedBy` 瀏覽器的座標點擊背景關閉備援。
   - **原生 `<details>` / `<summary>` 收合清單**：
     - [index.html](index.html) 與 [styles.css](styles.css) 將「已取得論文清單」改為原生 `<details open>` 展開／收合結構。
   - **原型互動強化**：
     - [prototype.js](prototype.js) 新增「送出檢索式預覽」即時連動（依關鍵字與 21 學門勾選動態組合 `.ti` 與 `.sglv1` 檢索式）與「已取得論文清單」標籤／搜尋篩選示範。
   - **結構補全與頁尾時間戳記**：
     - [ndltd-system-architecture.html](ndltd-system-architecture.html) 補齊 `<head>`、`<body>` 與導覽列樣式；三頁頁尾皆加上更新日期時間。
   - **驗證**：`node --check prototype.js` 與 `npx --yes modern-web-guidance@latest legacy-scan` 皆通過（`0 findings`）。

3. **技術與部署評估紀錄（GitHub Pages / Angular + Material Design）**
   - **Angular + Angular Material（MDC Web）可行性**：編譯後產出純靜態 HTML/CSS/JS，可在 **GitHub Pages** 正常運作；部署時需注意 `--base-href=/NDLTD/` 子路徑設定，以及 SPA 路由重新整理 404 問題（可用 `withHashLocation()` 或複製 `404.html` 解決）。
   - **GitHub Actions 部署**：
     - 若改用 Angular，建議透過 `.github/workflows/deploy.yml` 搭配 GitHub Pages（**Settings → Pages → Source** 改選 **GitHub Actions**）自動執行 `ng build` 並發佈；亦可選擇本機編譯輸出至 `docs/`，但較繁瑣。
     - 在尚未改框架前（目前純 HTML/CSS/JS），也可先切換為 GitHub Actions 直接上傳靜態檔部署，未來改用框架時只需在同一個 workflow 加入編譯步驟即可無縫銜接。
   - **框架與外觀差異**：
     - 單就 Angular 框架本身不會改變外觀（只要沿用現有 `styles.css` 即可與目前完全相同）；真正會改變視覺風格與互動手感（水波紋、浮動標籤、Material 表格／分頁等）的是是否引入 **Material Design（Angular Material）** 元件庫。

## 下次對話接續建議

- 目前靜態原型已完成現代化翻修與示範互動，若準備進入實際開發階段，可開始規劃 Node.js 本機伺服器（綁定 `127.0.0.1`）與 `playwright-core` 驅動 Edge 的專案骨架，或決定是否導入 Angular + Angular Material 與 GitHub Actions 自動部署流程。
