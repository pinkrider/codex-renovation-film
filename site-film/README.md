# 一次產出網站與影片

可直接使用隨附的 story.json。網站使用 HTML、CSS、JavaScript 和 360 張由 3D 模型生成的 WebP。影片使用同一組鏡頭和文案，重新編排成手機直式構圖。捲動網站時不會拖曳影片進度。

## 安裝和執行

需要 Node.js 20 以上、含 libx264 的 FFmpeg 和一套繁體中文字型。請在此目錄執行

```sh
npm install
npm run build
```

第一次執行產生 output/site/index.html 和 output/story.mp4。整個 site 一起搬移或交給靜態主機。要再做一版，指定新資料夾以免覆蓋。

```sh
node scripts/build.cjs story.json output-v2
```

若要使用 Codex，將 site-film 資料夾放入個人 Codex 的 skills 目錄。可請 Codex 按 SKILL.md 建立一份設定並執行。其他專案的素材無需加入此資料夾。

## 修改 story.json

- name、accent、background 分別設定名稱、重點色和底色。色碼使用六位十六進位。
- scenes 固定五幕，每幕有章名、標題與內文。建議標題 12 字內，內文 36 字內。模型和鏡頭採用固定示範格局，第一幕是俯視地坪，逐步立牆、形成屏風、加入收納，最後拉回全景。
- cta 是網站按鈕及影片片尾文字。contact 留空時提供本機演練的申請、選時段與確認流程，無個資欄位，不寫入資料庫。填入 HTTPS 網址後導向指定預約頁。
- seconds 為 5 到 120 的整數，預設 15 秒。影片為 1080 × 1920、24 fps。audio 可填已授權的本機混音檔路徑，只用於影片，過長截斷、過短補靜音。留空時沒有音軌。
- photo 可填本機 JPG 或 PNG 的路徑，建議使用和全景同角度的 3:2 橫幅。第五幕會轉入該照片，沒有自動對位或重建功能。設定路徑均以 story.json 所在位置為準。font 可另加本機字型檔路徑，供影片使用。
- 只分享 output/site 和 story.mp4。網站會公開顯示設定的文字、照片與預約網址，請使用可公開素材，不要填入金鑰或私人資料。

## 驗收

執行 node scripts/check.cjs output 可檢查畫格、五幕切換、回滑與示範表單，以及影片規格。需能執行 ffprobe。測試會在 Node 模擬 DOM，不包含實機瀏覽器畫面。
