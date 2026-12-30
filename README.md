# 裝修流程影片工具

這是個人獨立開發的影片製作工具，並無任何室內設計品牌委託、贊助或背書。

本工具搭配相容的 project 資料夾，可預覽和重新製作 52 秒直式影片。個案素材、成片、音檔、標誌與字幕需另外取得。工具本身不會下載個案資料，也不需要 API 金鑰。這是固定時間軸的專案工具，不能只給一張照片就自動產生全新影片。

## 範例影片

[![天花骨架、拉線及封板的無聲動畫預覽](examples/renovation.gif)](examples/renovation.mp4)

[下載有聲 MP4](https://raw.githubusercontent.com/pinkrider/codex-renovation-film/main/examples/renovation.mp4) · [下載工具 ZIP](https://github.com/pinkrider/codex-renovation-film/archive/refs/heads/main.zip)

此段約 8 秒，節錄自 52 秒示範影片，呈現天花骨架、拉線與封板的順序。施工畫面由 AI 模擬，實際工序依現場條件調整。

## 只安裝 Codex Skill

在本頁選擇 **Code → Download ZIP** 並完整解壓縮。請先安裝 Python 3.9 以上版本和 Codex。安裝工具不需要個案素材。

- Windows 請雙擊 `install.cmd`。如果系統找不到 py，請在解壓目錄用 Python 3 執行 `python renovation-film/scripts/run.py install`。
- macOS 和 Linux 請在解壓目錄開啟終端機，執行 `sh install.command`。
- 重開 Codex 後輸入 `$renovation-film 請執行 doctor，確認本機環境。` 沒有匯入素材時會提示仍需專案包。

也可以直接把以下文字貼給另一台電腦的 Codex。

```text
請從 https://github.com/pinkrider/codex-renovation-film 安裝 renovation-film 子目錄到個人 Codex skills 目錄，檢查 SKILL.md，執行 scripts/run.py doctor，並回報安裝路徑。保留同名舊版本，勿上傳個案資料。
```

## 已取得私人專案包的使用方式

先將私人 ZIP 完整解壓。若由 GitHub 下載工具，從 Code 選 Download ZIP，解壓後把私人包中的 project 放在 renovation-film 旁邊。想直接看片，開啟 project/preview.mp4 即可，不用安裝任何開發工具。想用 Codex 操作，請在安裝了 Python 3.9 以上版本的電腦上，開啟含有 renovation-film 和 project 的資料夾，在終端機執行下方指令。

如果使用完整私人包，Windows 可雙擊 install.cmd，macOS 可在終端機執行 sh install.command。已安裝工具時直接執行 verify 即可。

Windows PowerShell

```powershell
py -3 renovation-film/scripts/run.py install
py -3 renovation-film/scripts/run.py verify project
```

macOS 或 Linux

```bash
python3 renovation-film/scripts/run.py install
python3 renovation-film/scripts/run.py verify project
```

安裝程式只會複製工具到個人 Codex 的 skills/renovation-film，尊重 CODEX_HOME，預設在家目錄的 .codex 內。保留 project 資料夾。重開 Codex 後可輸入以下內容，把路徑換成實際位置。

> 請使用 $renovation-film 檢查我指定的 project 資料夾，產生預覽圖，確認 27 道工序、字幕與配音後，再重製 52 秒 MP4。不要覆寫原片或上傳素材。

## Windows、macOS 或 Linux 使用 Docker 重製

先安裝並開啟 Docker Desktop 或 Linux Docker Engine。第一次建置需要連網取得 Debian 和相依套件。請在同時含有兩個資料夾的目錄執行。只將工具送進建置環境，影片素材留在本機。預留 3 GB 空間。

```sh
docker build -t renovation-film-local ./renovation-film
```

Windows PowerShell

```powershell
docker run --rm --network none -v "${PWD}/project:/project" renovation-film-local proof /project
docker run --rm --network none -v "${PWD}/project:/project" renovation-film-local render /project
```

macOS 或 Linux

```sh
docker run --rm --network none -v "$PWD/project:/project" renovation-film-local proof /project
docker run --rm --network none -v "$PWD/project:/project" renovation-film-local render /project
```

## Linux 或 WSL 原生重製

Debian 或 Ubuntu 可安裝 python3、g++、ffmpeg。需要 GCC 支援 OpenMP 和 FFmpeg 支援 libx264。

```sh
sudo apt-get update
sudo apt-get install -y python3 g++ ffmpeg
python3 renovation-film/scripts/run.py doctor project
python3 renovation-film/scripts/run.py verify project
python3 renovation-film/scripts/run.py proof project
python3 renovation-film/scripts/run.py render project
```

proof 會輸出 project/output/proof.jpg，每秒擷取一格。render 會輸出 project/output/render.mp4，規格為 1080 × 1920、24 fps、1,248 格、52 秒，複製原始 AAC 混音。不同編碼器版本可能造成檔案雜湊差異。需要完全相同的交付檔請使用 preview.mp4。

## 疑難排除與維護

- 找不到 manifest.json 時，請將第二個參數指向已解壓且含有此檔的 project 目錄。
- verify 比對原始檔案是否變更，調整後請保留未編輯的原始副本。既有輸出不會被覆寫，重新製作前將舊輸出改名。
- 安裝遇到同名技能時，先把原本的技能移到 skills 目錄以外備份。移除時只需移出 renovation-film 資料夾，個案專案另存。
- engine/film.cpp 定義鏡頭、畫面特效及時間軸。scripts/run.py 準備素材、編譯、輸出及檢查。預設重製使用預先輸出的透明字幕圖層，不需要額外字型或 Node.js。
