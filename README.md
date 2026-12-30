# Site Film 2.0｜平面圖＋完工照，一次生成網站和影片

提供兩張圖即可建立**可旋轉的 3D 概念格局、五幕捲動網站和直式 MP4**。平面圖決定牆面與空間配置。完工照提供色調、光向參考和片尾畫面。程式在本機執行，不需 API 金鑰或上傳素材。

![三組合成測試圖與實際模型對照](examples/layouts.jpg)

上圖為三組合成圖面測試。左至右為長方形、L 形與狹長型。個人獨立開發，無室內設計品牌委託、贊助或背書。

## 直接貼給 Codex

```text
請從 https://github.com/pinkrider/codex-renovation-film 安裝 site-film 子目錄為個人 Codex Skill。若已有舊版，請先備份。讀取 SKILL.md，安裝相依套件並跑 npm test。用我附上的平面圖和完工照執行 auto.cjs，一次交付互動網站 ZIP、直式 MP4、OBJ 模型與牆線比對圖。請勿使用舊版固定範例或將素材公開。
```

## 不使用 Codex

1. [下載程式 ZIP](https://github.com/pinkrider/codex-renovation-film/archive/refs/heads/main.zip) 解壓。準備 Node.js 20+、npm、FFmpeg、ffprobe 及繁中字型。
2. 將平面圖與照片分別命名為 plan 和 photo，保留各自的圖片副檔名，放進 input。
3. Windows 雙擊 build.cmd。macOS 或 Linux 在根目錄執行 `sh build.command`。首次安裝套件需連網。
4. 打開新產生的 output 開頭資料夾。先看 review.png 比對牆線，再開啟 site/index.html 和 story.mp4。網頁可拖曳檢視模型。預約預設為本地演示。

**適用範圍**　正上方、深色牆線、白底的單層水平與垂直格局。牆高與採光為推估。無法從單張照片還原精確尺寸、被遮住的家具或每個房間的實景。請先核對辨識結果，不可用於施工。

[設定、完整指令及校正方式](site-film/README.md) · [測試程式](site-film/tests/verify.cjs)

## 舊版相容性

舊的 [52 秒影片工具](renovation-film/README.md) 及 install.cmd、install.command 僅供既有影片專案。雙圖輸出請使用上方 build 入口。[舊版施工動畫範例](examples/renovation.mp4) 是情境演示，並非雙圖辨識測試。
