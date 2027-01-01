[English](README.md) · **繁體中文**

<p align="center"><img src="dist/brand/jamcorner.svg" width="90" height="90" alt="JamCorner"></p>

# JamCorner 1.5

選擇自己彈吉他或貝斯，輸入和弦、樂風與速度，用四軌混音器調整鼓、貝斯、鍵盤與節奏吉他。支援手機、平板和桌面瀏覽器。免安裝、免登入，播放和混音都在裝置上完成。

**[開啟練習室](https://jamcorner.logicresonance.com/)** · [下載或檢視範例](examples/slow-blues.md) · [版本紀錄](CHANGELOG.md) · [音源署名](dist/credits.txt)

[使用說明](docs/guide.zh-TW.md) · [Bass Pocket 範例譜](examples/bass-pocket.md)

## 試聽 1.5 的伴奏

從「Markdown → 開啟 .md」載入 [Funk Pocket 四小節範例](examples/funk-pocket.md)。速度是 96 BPM，和弦依序為 Am7、D9、Fmaj7 轉 E7、Am7。先獨奏貝斯，聽進入 Fmaj7 前的導音，再一起聽吉他與鍵盤。吉他會依標準調弦選把位，鍵盤會適時把根音留給貝斯。

展開 Swing 下方的「樂團演奏」。選「固定」反覆練同一段，或選「變奏」輪換重音與句尾。試試「搶拍」或「落拍」，感受貝斯、鍵盤及吉他和鼓的相對位置。戴耳機可比較乾音、錄音室及小舞台。舊譜預設使用固定、正拍及錄音室。

## 選擇自己彈的樂器

選 **Bass**，樂團會把貝斯聲部留給你。大鼓和小鼓的重音更清楚，鍵盤移到較高音域，節奏吉他加入伴奏。可從 Funk → Pocket、96 BPM 開始。想參考原本的貝斯走位，按混音器 Bass 軌的 **M** 解除靜音。

選 **Guitar**，預設由鼓、貝斯和鍵盤伴奏。練 Solo 時可開啟 Guitar 軌。Auto 會依節奏搭配音色，也能手動選 Clean Electric、Crunch Electric、Distortion Electric、Acoustic Guitar 或 Muted Guitar。兩種模式各自記住混音，共用和弦、速度、移調與循環範圍。

## 切換語言

首次開啟時，中文瀏覽器會顯示繁體中文，其他語言預設顯示英文。點右上角 **EN** 或 **繁中** 即可切換。瀏覽器會記住你的選擇。切換時不必停止播放，曲名、筆記與和弦都會保留原文。按 **?** 查看目前語言的操作說明。

## 練一段 Slow Blues

1. 點選頁首的文件圖示，選「試用範例」，再按「載入練習」。
2. 按下播放，以 80 BPM 練習 Am、F、C、G。第 9 小節起，每小節第 3 拍換和弦。
3. 用 A–B 選取第 9 到 12 小節，單獨練這段。切換樂風時，鎖頭會保留目前速度。
4. 使用「另存 .md」下載練習檔，或按「匯出 WAV」取得音檔。

首次開啟的基本音源約 7.2 MB（傳輸壓縮前）。吉他、其他樂器音色和手打擊樂依編曲載入，第一次使用新音色時請保持網路連線。若播放無聲，可在「測試聲音」檢查音訊輸出並試用相容播放。練習循環建議使用連續播放。

## 伴奏選項

- 10 種樂風、56 種節奏，支援 2/4、3/4、4/4、5/4、6/8、9/8、12/8。
- 1 到 64 小節、40 到 220 BPM、逐拍換和弦、整曲移調、預備拍與節拍器。
- 可調整編曲密度、Humanize、Swing、鼓過門、貝斯走位，各軌可獨立設定音色與音量。

## Markdown 和弦譜

以下範例共四小節。直線分隔小節，4/4 拍的 `| Am F |` 會讓 Am 和 F 各佔兩拍。也可用 `| [Am . . F] |` 指定第 4 拍換到 F，句點延續前一拍。

```markdown
---
title: Weekend Jam
style: Blues
variation: Slow Blues
meter: 4/4
bpm: 80
---

## Chords

| Am | F | C | G |

## Notes

第二輪開始彈 Solo。
```

另存時保留原調和弦、移調設定及筆記，載入時自動計算小節。請將要播放的和弦依序放在同一個 `## Chords` 段落。檔案須為 UTF-8，大小上限 512 KB。

## 練習資料

「我的練習」與最近開啟的內容（含匯入的筆記）保存在該網址的瀏覽器本機儲存區。應用程式不會把和弦、筆記或產生的 WAV 上傳到伺服器。換網址、換裝置或清除瀏覽資料前，請先另存 Markdown，到新環境再開啟。使用共用電腦時，請留意這些本機資料。

Markdown 可用 `play_as: Bass` 與 `guitar: Auto` 指定貝斯模式和自動吉他音色。`volume`、`mute` 的順序為 Drums、Bass、Keys、Guitar。舊三軌譜仍可用 Guitar 模式開啟。另存 Markdown 會保存使用中的混音，瀏覽器的「我的練習」則會保存兩種混音。

## 開發與測試

`dist/` 包含全部靜態原始碼、圖示與音源，無需安裝套件或建置。從儲存庫根目錄啟動本機預覽，再開啟 [localhost](http://localhost:8080/)。

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

在 Node.js 22 或更新版本執行測試。

```sh
node tests/run.cjs
```

測試涵蓋 Markdown 讀寫、範例譜、音源與署名、節拍一致性、循環接點、播放中換樂風及移調。測試中的播放時鐘使用模擬物件，實機音訊仍需要瀏覽器驗證。

另有 [瀏覽器測試](tests/browser.cjs)。安裝 Playwright 和對應的瀏覽器後，可執行 `node tests/browser.cjs` 或 `BROWSER=webkit node tests/browser.cjs`。自訂執行檔時設定 `BROWSER_PATH`。測試會暫時開啟本機伺服器，檢查語言、觸控版面、音源載入、播放及 WAV 下載。

| 檔案 | 內容 |
| --- | --- |
| `dist/index.html`、`dist/style.css`、`dist/ui.js` | 操作介面、練習紀錄與匯入匯出 |
| `dist/music.js`、`dist/rhythms.js`、`dist/arrange.js` | 和弦、節奏、各樂風的編曲 |
| `dist/score.js`、`dist/feel.js` | 逐拍和弦、音符、力度與律動 |
| `dist/guitar.js`、`dist/guitar-*.js` | 刷弦、和弦配置、音箱處理與取樣 |
| `dist/palette.js`、`dist/player.js` | 音色、排程、混音與 WAV |
| `dist/i18n.js`、`dist/guide.js` | 雙語文字、語言偏好及站內使用說明 |
| `dist/markdown.js` | 和弦譜與 YAML 設定的讀寫 |

部署時以 `dist/` 為靜態網站根目錄，維持音源、字型和授權說明的相對路徑。Cloudflare Workers 使用根目錄的 `wrangler.jsonc`。是否自動部署取決於 Workers Builds 的分支設定。

## 署名與授權

本專案未為自行撰寫的程式碼或品牌圖形另行指定開源授權。第三方素材與工具依各自的授權條款使用。

- [音源及鼓譜來源、作者與修改說明](dist/credits.txt)
- [JamCorner Studio 鼓組的 CC BY-SA 3.0 條款與作者的音樂作品例外](dist/studio-kit.txt)
- [VCSL 打擊樂器取樣清單](dist/percussion.txt) 和 [FluidR3 GM 授權](dist/Fluid-license.txt)
- [Manrope 字型](dist/OFL.txt) 和 [js-yaml](dist/js-yaml-LICENSE.txt)

WAV 內含署名資訊，轉檔時可能遺失。公開分享時可在「使用說明」的「音源與授權」下載署名檔，依實際使用的素材附上相關資訊。
