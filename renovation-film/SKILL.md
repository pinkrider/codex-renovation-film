---
name: renovation-film
description: 在本機檢查、預覽或重新輸出 52 秒直式裝修流程專案，支援施工階段、27 道工序字幕與完工實景。需要已解壓縮的相容 project 資料夾。
---

以繁體中文操作。先確認使用者要播放、驗證或重製，以及 project 資料夾位置。若使用者只想觀看成品，直接開啟 project/preview.mp4。別將私人素材放入公開儲存庫或第三方服務。

用本技能所在位置的 scripts/run.py 執行 doctor 與 verify，第二個參數填 project 絕對路徑。Windows 以 py -3 執行，macOS 和 Linux 以 python3 執行。若未安裝編譯工具，參考 README 的 Docker 方法。若無素材包，說明需要相容的私人包，不能僅靠工具重建原案。

先執行 proof，查看 output/proof.jpg 的文字、施工順序及視覺銜接。使用者要求成片時再執行 render。確認輸出長度、尺寸、音軌與實際檔案位置。保留原檔，若輸出已存在先建立新的工作副本。不要聲稱推演的施工畫面為現場實拍。不得自動發布或購買服務。
