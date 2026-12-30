# 一次生成互動網站與直式影片

個人獨立開發的網站與短影音工具，未受任何室內設計品牌委託或贊助。

**只改一份 [story.json](site-film/story.json)，執行一次就輸出兩份作品。** 五幕互動網站與 9:16 MP4 共用模型、鏡頭、章節、配色與文案。

![五幕示例](examples/site-film.jpg)

| 輸出 | 用途 |
|---|---|
| site/index.html 及同層資源 | 可前後捲動、支援手機與桌機排版的五幕靜態網站，附預約演示 |
| story.mp4 | 1080 × 1920、24 fps，預設 15 秒，可指定本機混音檔 |

## 快速開始

[下載工具 ZIP](https://github.com/pinkrider/codex-renovation-film/archive/refs/heads/main.zip) 並完整解壓。先安裝 Node.js 20 以上、npm、FFmpeg 與繁體中文字型。隨附匿名模型和文案，不需要私人素材包。首次下載套件需要網路。

- Windows 雙擊根目錄的 **build.cmd**。macOS 或 Linux 請在根目錄執行 **sh build.command**。兩者都會建立新的 output 開頭資料夾。
- 也可以在 site-film 目錄執行 `npm install`，接著執行 `npm run build`。預設輸出在 site-film/output。再次輸出請指定新位置，詳見 [完整設定](site-film/README.md)。
- 雙擊 site/index.html 看網站，播放 story.mp4 看影片。部署網站時把整個 site 目錄上傳。預約預設只在畫面演示，若要收單請填寫自有 HTTPS 預約頁網址。

## 直接貼給另一台電腦的 Codex

```text
從 https://github.com/pinkrider/codex-renovation-film 安裝 site-film 子目錄為 Codex Skill，閱讀 SKILL.md。檢查 Node、FFmpeg 和繁中字型，使用內附 story.json 在新的工作資料夾一次生成五幕互動網站和直式 MP4，執行 scripts/check.cjs，告訴我兩份成品的位置。不要發布到網路。
```

預設內容為固定格局的模型演示。可自行替換文案、主色、片長、完工照和影片音訊。更換照片不會自動重建另一個空間。沒有內建 GTM、資料庫或真實時段管理。

## 另附舊版影片工具

[renovation-film](renovation-film/README.md) 用於重製既有的 52 秒影片，需另備相容專案包。根目錄 install.cmd 和 install.command 僅安裝此舊工具。要一次產出網站和影片請使用上方 **build** 指令。

[舊版施工演示片段](examples/renovation.mp4) 為 AI 模擬，與上方網站示例分開。
