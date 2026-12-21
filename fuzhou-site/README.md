# 浮洲容積模擬：網站部署說明

這個資料夾就是完整網站，三個檔案放在同一層：

- `index.html`：頁面本體
- `fuzhou.json`：浮洲計畫區分區街廓與塔樓配置資料
- `osm.json`：OpenStreetMap 底圖與現況建物資料

## 部署方式（擇一）

**Netlify**：登入 app.netlify.com，進入 Sites，把整個 `fuzhou-site` 資料夾拖進「Deploy manually」區塊，就會拿到網址。

**GitHub Pages**：把三個檔案推到 repo 根目錄，在 Settings 的 Pages 選擇 main 分支，存檔後就會產生網址。

## 注意

- 必須放在網站伺服器上才能運作。直接雙擊 `index.html` 時，瀏覽器會擋下讀取 json，畫面停在「圖資載入失敗」。要在本機看，請用單檔版，或在資料夾內執行 `python3 -m http.server` 後打開 http://localhost:8000。
- 頁面會從 unpkg.com 載入 deck.gl 8.9.35，從 Google Fonts 載入 Noto Sans TC，所以需要連網。
- 地圖右下角的 OpenStreetMap 版權標示依 ODbL 授權必須保留。
- 法規參數寫在 `index.html` 的 `RULES` 物件中，計畫變更時直接修改數字即可。
