# JamCorner 1.5 使用說明

[English](guide.md) · [開啟 JamCorner](https://jamcorner.logicresonance.com/) · [專案介紹](../README.zh-TW.md)

## 讓樂團陪你彈貝斯

1. 在上方「我彈的樂器」選 **Bass**。混音器裡的 Bass 軌預設靜音，你負責彈貝斯，鼓、鍵盤和節奏吉他負責伴奏。
2. 選 **Funk → Pocket**，設為 **96 BPM** 後按播放。也可以下載 [Bass Pocket 八小節範例](../examples/bass-pocket.md)，從 Markdown 開啟檔案並載入。第 7 小節在第 3 拍換和弦。
3. 想聽原本的貝斯走位，按 Bass 軌的 **M** 解除靜音。再按一次，就能自己接手。**S** 可單獨聽一軌，再按一次回到合奏。
4. 換彈吉他時，在上方選 **Guitar**。這個模式預設有貝斯，節奏吉他靜音。想練 Solo，可以解除 Guitar 軌的靜音，讓另一把吉他刷和弦。

上方選自己彈的樂器，混音器調整伴奏。切換時會保留和弦、移調、樂風、節奏、拍號、速度及 A–B 範圍。連續播放時通常在下一小節切換。「重設」只會還原目前模式的混音。

## 調整伴奏

**Auto** 依樂風和節奏選擇音色，旁邊會顯示目前使用的音色。手動指定後，換樂風也會保留選擇。Bass 模式的鍵盤預設使用 Auto，Blues 和 Reggae 搭配風琴、R&B 搭配 Rhodes、Jazz 搭配鋼琴。鍵盤彈較高的音域，大鼓與小鼓的重音更清楚。

| Guitar 音色 | 建議搭配 | 可以聽到的特色 |
| --- | --- | --- |
| Clean Electric | Jazz → Swing、R&B → Neo Soul | 乾淨的和弦與句間留白 |
| Crunch Electric | Blues → Shuffle、Rock → Classic | 輕微破音與撥弦顆粒 |
| Distortion Electric | Metal → Double Kick | 強力和弦之間的掌根悶音 |
| Acoustic Guitar | Pop → Acoustic、Country → Country Ballad | 木吉他下刷較飽滿、上刷較輕 |
| Muted Guitar | Funk → Pocket | 十六分音符切分與消音刷弦 |

想試反拍可選 **Reggae → One Drop**，拉丁切分可選 **Latin → Samba**。Simple 讓伴奏更精簡，Rich 加入更多切分。Tight 對齊節拍，同一次刷弦的各條弦仍會依序發聲。Swing 選 Auto 會恢復原本的律動。

## 固定練習與循環變奏

開啟 [Funk Pocket](../examples/funk-pocket.md)，展開 Swing 下方的「樂團演奏」。先獨奏 Drums，聽閉鈸如何在相同細分拍上輪替三個取樣。再解除獨奏，一次調整一個選項。

| 控制項 | 聆聽重點 | Markdown 設定 |
| --- | --- | --- |
| 循環 | 「固定」每輪重複相同的演奏。「變奏」輪換重音、鈸的開合、音長及小鼓輕擊。鼓過門可設成每 4、8 或 12 小節一次，聽句尾的變化。 | `jam_variation: false` 或 `true` |
| 拍點 | 「正拍」不額外調整進拍。「搶拍」讓貝斯、吉他和鍵盤稍早進拍，「落拍」則稍晚。鼓和節拍器保持原拍點。 | `jam_pocket: On beat`、`Push` 或 `Lay back` |
| 空間 | 「乾音」關閉空間反射，「錄音室」保留短殘響，「小舞台」增加空間感。貝斯始終置中，維持乾音。 | `jam_room: Dry`、`Studio` 或 `Club` |

要精準練拍可用「固定」搭配「正拍」與 Tight。貝斯走位選「跟隨樂風」搭配 Standard 或 Rich，就能在合適的音程聽到滑音、擊弦。切分節奏下，Rich 也會在部分大鼓前加入短促的消音。試試 Jazz 或 R&B 的七和弦，聽鍵盤如何讓出根音，或在 Pop 聽分解和弦。音箱響應及貝斯技巧都使用內建取樣和程式模擬。

開啟變奏後，連續播放依序輪換四種演奏。相容播放在選段不超過 60 秒時輪換四種，更長的選段輪換兩種。WAV 一律匯出第一輪。兩種練習模式共用這三個設定，另存 Markdown 時一起保存。原有的 `variation` 仍指定 Pocket 等節奏名稱。

若音色載入失敗，恢復連線後再按播放。第一次播放或匯出時會載入選定的吉他，即使吉他軌已靜音也會準備好，方便隨時解除靜音。其他音色與打擊樂依編曲載入。

## 編輯、循環與儲存

- 點小節逐拍改和弦，或用「整段編輯」。4/4 拍的 `| Am F | C G |` 每兩拍換和弦，`[Am . . F]` 在第 4 拍才換到 F。C/E 這類斜線和弦指定貝斯音。
- 「A–B 循環」可重複一段。換樂風前可先鎖定 BPM。要換調按「移調」，選「原調」可還原。
- 「我的練習」在目前瀏覽器保存兩種混音。另存 Markdown 會寫入目前模式及該模式的混音，包含獨奏狀態。`volume` 和 `mute` 的順序是 Drums、Bass、Keys、Guitar。舊的三軌譜會以 Guitar 模式開啟，節奏吉他預設靜音。
- 「匯出 WAV」依目前的範圍和混音輸出一輪，不含節拍器與預備拍。要留給自己彈貝斯，匯出前先確認 Bass 已靜音、各軌皆未獨奏。分享音檔時請保留[音源署名](../dist/credits.txt)。
- 聽不到伴奏時，先解除獨奏、檢查靜音與音量，再到「測試聲音」試播。若連續播放無法使用，可改用相容播放。
