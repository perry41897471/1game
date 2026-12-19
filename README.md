# 《月子生活迷思大破解》網頁遊戲

純前端單機版衛教互動是非題問答遊戲（HTML / CSS / JavaScript），無需伺服器或後端資料庫，可直接上傳至靜態網頁空間並分享至 Facebook 遊玩。

## 檔案與模組結構

- `index.html`：主頁面模組（遊戲容器、雙角 Logo 配置、狀態面板、Open Graph 社群分享中繼設定）。
- `css/style.css`：樣式模組（卡片視覺、按鈕回饋、雙角 Logo 固定定位、半透明暫停遮罩、動態視口高度與手機版 Facebook 內建瀏覽器 RWD 適配）。
- `js/questions.js`：題庫內容模組（4 題是非題目、配分設定與解析文字；未來新增題目或週次僅需修改此檔）。
- `js/game.js`：遊戲核心模組（`start` / `playing` / `paused` / `result` 狀態機、計分與鎖定邏輯、滑鼠左鍵點擊與空白鍵暫停切換）。
- `assets/`：圖像素材模組
  - `logo-tainan-postpartum.png`：左上角 Logo（圖 1：臺南市到宅坐月子）
  - `logo-public-lottery.png`：右下角 Logo（圖 2：公益彩券 財政部關心您）
  - `og-share.jpg`：Facebook 分享預覽縮圖

## 操作方式與計分規則

- **作答方式**：滑鼠左鍵點擊「正確」或「錯誤」按鈕作答（手機裝置亦可觸控點擊）。
- **暫停控制**：遊戲進行中按下鍵盤 `空白鍵` 暫停或繼續遊戲；亦可於暫停遮罩點擊「繼續遊戲」。
- **計分方式**：共 4 題，每題 25 分，答對加 25 分，答錯加 0 分，總分 100 分。

## Facebook 部署與維運建議

1. **靜態網站託管**：將整個專案資料夾（`index.html`、`css/`、`js/`、`assets/`）上傳至支援 HTTPS 的靜態空間（如 GitHub Pages、Cloudflare Pages、Netlify 或單位靜態主機）。
2. **中繼網址設定**：部署完成取得正式 HTTPS 網址後，建議在 `index.html` 的 `<head>` 補上：
   - `<meta property="og:url" content="您的正式網址" />`
   - 並將 `og:image` 與 `twitter:image` 的 `content` 更新為完整 `https://...` 絕對路徑，確保 Facebook 爬蟲能穩定讀取預覽圖。
3. **預覽快取更新**：首次發布或修改標題、說明、縮圖後，請使用 [Facebook 分享偵錯工具（Sharing Debugger）](https://developers.facebook.com/tools/debug/) 輸入網址並點擊「再次抓取（Scrape Again）」更新貼文預覽。
4. **題庫維護**：若需更新週次內容或新增題目，只需修改 `js/questions.js` 內的 `QUESTIONS` 陣列並重新上傳靜態檔案即可。
