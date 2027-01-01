'use strict';

// Only bundled copy goes into this markup. Chart notes and titles are never interpolated.
function practiceGuide() {
  const pick = (zh, en) => language === 'en' ? en : zh;
  const topic = (zh, en, body) =>
    '<details><summary>' + pick(zh, en) + '</summary>' + body + '</details>';
  return '<div class="guide">' + pick(
    '<p><b>先練四小節</b>　按播放，跟著 Am、F、C、G 各彈一小節。想慢一點，直接把 80 BPM 改成 65。按空白鍵播放或暫停，Esc 回到開頭。</p><p>按右上角 <b>EN</b> 切換英文，瀏覽器會記住你的選擇。切換語言會保留和弦、筆記和播放位置。</p>',
    '<p><b>Play your first four bars.</b> Press Play and strum Am, F, C and G for one bar each. For a slower start, change 80 BPM to 65. Space plays or pauses. Esc returns to the start.</p><p>Choose <b lang="zh-Hant">繁中</b> in the header for Traditional Chinese. Your browser remembers the choice. Chords, notes and playback position stay intact.</p>'
  ) + topic('吉他與貝斯伴奏', 'Guitar and bass backing', pick(
    '<p>上方選自己彈的樂器。<b>Bass</b> 預設關閉貝斯伴奏，加入節奏吉他、提高鍵盤音域，並加強大鼓和小鼓。試試 Funk → Pocket、96 BPM。想聽貝斯走位，按 Bass 軌的 M 解除靜音。</p><p><b>Guitar</b> 預設由鼓、貝斯和鍵盤伴奏。想多一把吉他刷和弦，可解除 Guitar 軌的靜音。Auto 跟隨節奏，也可選 Clean、Crunch、Distortion、Acoustic 或 Muted。</p><p>切換模式保留和弦、移調、速度、樂風和 A–B 範圍。「重設」只還原目前模式的混音。「我的練習」會保存兩種混音，Markdown 只保存目前模式和混音。舊三軌譜會以 Guitar 模式開啟。</p>',
    '<p>Select the instrument you play. <b>Bass</b> mutes the backing bass by default, adds rhythm guitar, raises the keyboard register and brings out the kick and snare. Try Funk → Pocket at 96 BPM. Tap M on the Bass track to hear the bass line.</p><p><b>Guitar</b> starts with drums, bass and keys. Unmute the Guitar track to add a second guitarist. Auto follows the rhythm, or choose Clean, Crunch, Distortion, Acoustic or Muted.</p><p>Switching keeps chords, transposition, tempo, style and A–B range. Reset affects the current mix only. My practice keeps both mixes. Markdown saves the active mode and mix. Older three-track charts open in Guitar mode.</p>'
  )) + topic('和弦與小節', 'Chords and bars', pick(
    '<p>點一個小節，選第 1 拍輸入 Am，第 3 拍換成 F。第 2、4 拍保留橫線，讓前一拍延續。按「試聽」確認，再按「套用」。「小節操作」可複製、貼上、插入或刪除。插入時會帶入該小節的第一個和弦。</p><p>在「整段編輯」貼上 <code>[Am . F .] C G</code>，句點表示延續。可設定 1–64 小節，增加時會循環填入現有和弦。</p>',
    '<p>Tap a bar. Set beat 1 to Am and beat 3 to F. Leave dashes on beats 2 and 4 to hold the previous chord. Press Listen, then Apply. Open Bar tools to copy, paste, insert or delete a bar. New bars start with the first chord of the selected bar.</p><p>In Edit all, paste <code>[Am . F .] C G</code>. A dot holds the last chord. Choose 1–64 bars. Adding bars repeats the existing progression.</p>'
  )) + topic('節奏、拍號與速度', 'Rhythm, meter and tempo', pick(
    '<p>左右滑動樂風和節奏，或點「樂風」查看全部選項。連續播放時，切換會在下一小節生效。鼓過門從播放範圍起點計算，演奏強度控制力度。</p><p>輸入 40–220 BPM、拖曳滑桿或按 TAP 測速。鎖定後換樂風會保留 BPM。解鎖後，若仍在預設速度且未移調，切換樂風會帶入建議速度。</p><p>2/4、3/4、4/4、5/4 以四分音符為一拍。6/8、9/8、12/8 以附點四分音符為一拍，每三個小點代表一大拍。改拍號會按比例調整和弦位置。</p>',
    '<p>Swipe through styles and rhythms, or tap Style to see them all. In Continuous mode, changes start on the next bar. Fills count from the start of your selection. Intensity changes how hard the band plays.</p><p>Enter 40–220 BPM, drag the slider or tap TAP. Lock the tempo to keep it across style changes. When unlocked, changing styles sets a suggested tempo if you are at the default tempo with no transposition.</p><p>In 2/4, 3/4, 4/4 and 5/4, each beat is a quarter note. In 6/8, 9/8 and 12/8, every three dots form one dotted-quarter beat. Changing the meter scales the chord positions.</p>'
  )) + topic('編曲密度、Humanize 與 Swing', 'Density, Humanize and Swing', pick(
    '<p>Simple 簡化鼓點、貝斯、鍵盤及刷弦。Standard 保留原節奏。Rich 加入切分、鬼音和經過音。手動指定的貝斯走位優先。</p><p>Tight 對齊拍點，Natural 和 Loose 依序增加時差與力度變化，計時鈸維持拍點。Swing 設為 50% 時平均分拍，約 67% 時呈現長短拍。按「自動」回到節奏原有的律動。</p>',
    '<p>Simple leaves more space. Standard keeps the original groove. Rich adds syncopation, ghost notes and passing tones. An explicit Bass setting takes priority.</p><p>Tight plays on the grid. Natural and Loose add increasing variations in timing and dynamics while keeping the cymbal pulse steady. Set Swing to 50% for even subdivisions or about 67% for a long-short feel. Auto restores the default.</p>'
  )) + topic('樂團演奏', 'Band settings', pick(
    '<p>展開 Swing 下方的「樂團演奏」。選「固定」練同一段，選「變奏」輪換重音、鈸聲與句尾。鼓過門可設每 4、8 或 12 小節一次。</p><p>「搶拍」和「落拍」讓貝斯、鍵盤和吉他稍早或稍晚進拍。精準練拍可用「正拍」與 Tight。空間可選乾音、錄音室或小舞台，貝斯維持置中乾音。</p><p>連續播放輪換四種變奏。相容播放在選段超過 60 秒時輪換兩種。WAV 匯出第一輪。設定會寫進 Markdown。音色載入失敗時，請恢復連線後再按播放。</p>',
    '<p>Expand Band settings below Swing. Fixed repeats a take. Vary rotates accents, cymbals and phrase endings. Try a drum fill every 4, 8 or 12 bars.</p><p>Push and Lay back move bass, guitar and keys slightly ahead of or behind the drums. Try On beat with Tight for timing practice. Choose Dry, Studio or Club. Bass stays dry and centred.</p><p>Vary cycles through four takes. Compatibility uses two for selections longer than 60 seconds. WAV saves the first pass. Markdown keeps these choices. If a sound fails to load, reconnect and press Play again.</p>'
  )) + topic('片段練習、移調與播放', 'Loops, transposition and playback', pick(
    '<p>按「A–B 循環」選起訖小節，按「全曲」解除範圍。循環鍵控制是否重複。點波形可跳到指定位置，預備拍只在從頭播放時加入一小節。</p><p>移調會一起移動轉位低音，換樂風後仍保留設定。選「回原調」再按「套用」即可還原。</p>',
    '<p>Use A–B loop to choose the first and last bars. All bars clears the range. Loop turns repetition on or off. Tap the waveform to seek. Count-in adds one bar only when starting from the beginning.</p><p>Transpose moves slash-chord bass notes too. Switching styles preserves the shift. Choose Original key, then Apply to reset.</p>'
  )) + topic('我的練習與 Markdown', 'My practice and Markdown', pick(
    '<p>練習和匯入的筆記只保存在這個網址的瀏覽器裡。共用電腦上的其他使用者可能看得到。清除瀏覽資料、換裝置或換網址前，請用 Markdown → 另存 .md 備份。</p><p>按文件圖示開啟 UTF-8 的 .md 檔（最多 512 KB）或貼上和弦譜。把小節放在同一個 <code>## Chords</code> 段落，以直線分隔，如 <code>| Am F | C G |</code>。另存時保留原調、移調設定、<code>## Notes</code> 與自訂欄位。載入時再套用移調。</p>',
    '<p>My practice stores sessions and imported notes in this browser for this site only. Others on a shared device may see them. Back up with Markdown → Save .md before clearing browser data or changing devices or sites.</p><p>Open a UTF-8 .md file up to 512 KB or paste a chart. Put all bars under one <code>## Chords</code> heading and use bar lines, as in <code>| Am F | C G |</code>. Saving preserves the original key, transpose setting, <code>## Notes</code> and custom fields. The shift is applied when you load the chart.</p>'
  )) + topic('混音、聲音與 WAV 匯出', 'Mixer, sound and WAV export', pick(
    '<p>在各軌旁選擇音色，M 靜音，S 獨奏。沒有聲音時，按「測試聲音」播放測試音樂，必要時改用「相容播放」。</p><p>「匯出 WAV」依目前的混音和 A–B 範圍輸出一輪伴奏，不含節拍器與預備拍。</p>',
    '<p>Choose a sound for each track. M mutes it and S solos it. If you hear nothing, open Sound check, play the test clip and try Compatibility mode.</p><p>Export WAV renders one pass of the current mix and A–B range without the metronome or count-in.</p>'
  )) + topic('音源與授權', 'Samples and licenses', creditsGuide()) + '</div>';
}

function creditsGuide() {
  if (language === 'zh-Hant') return `<p><a href="credits.txt" download="JamCorner-Credits.txt">下載音源署名與授權說明</a>　公開分享 WAV 時，請依實際使用的素材附上相關署名。</p>JamCorner Studio 鼓組改編自 Glen MacArthur 的 AVLDrumkits-BlackPearl-2023，裁切、重新取樣、調整音量及力度分層。改編取樣以 <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> 釋出，請參閱<a href="studio-kit.txt">作者音樂作品例外與來源</a>。手鼓、拍手、木棒、牛鈴及沙鈴採用 <a href="percussion.txt">Versilian Studios · VCSL</a>（CC0）。<br>
Rock、Blues、Funk 等原版節奏使用真人鼓譜，新節奏採逐拍編曲。鼓譜節選自 Google LLC 的 <a href="https://magenta.tensorflow.org/datasets/groove" target="_blank" rel="noopener">Groove MIDI Dataset</a>（<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>），速度、拍點與力度經調整。4/4 拍選段依鼓手／場次／檔案編號排列。Blues 5/1/17、8/1/20，Rock 3/1/18、1/1/202、1/2/62，Funk 7/2/72、1/2/90、1/1/101，Pop 7/3/11、1/3/6，Jazz 10/1/1、5/1/1、7/2/112。其餘鼓譜依樂風和拍號自行編排。<br>
電貝斯、鋼琴、電吉他（Karoryfer）與木吉他（Iowa）取樣來自 <a href="https://github.com/nbrosowsky/tonejs-instruments">N. Brosowsky · tonejs-instruments</a>（<a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>），經裁切、重採樣、移調與混音。<br>
部分貝斯、電鋼琴和 Clavinet 使用 Frank Wen 及 Toby Smithe 的 <a href="Fluid-license.txt">FluidR3 GM（MIT）</a> 取樣。Rhodes 使用電鋼琴取樣與合成，風琴及弦樂墊底以合成模擬。不同鼓組為同套鼓的音色處理及電子鼓疊加。<br>
字型 Manrope · <a href="OFL.txt" download="OFL.txt">SIL OFL</a>。YAML 解析採用 js-yaml（<a href="js-yaml-LICENSE.txt">MIT</a>）。`;
  return `<p><a href="credits.txt" download="JamCorner-Credits.txt">Download credits and license notes</a>. Include the applicable credits when sharing WAV files.</p>
  <p>JamCorner Studio adapts Glen MacArthur’s AVLDrumkits-BlackPearl-2023 through trimming, resampling, level adjustment and velocity layers. See <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> and the <a href="studio-kit.txt">music exception and sample sources</a>. Hand percussion comes from <a href="percussion.txt">Versilian Studios · VCSL</a> (CC0).</p>
  <p>Selected 4/4 grooves adapt tempo, timing and dynamics from Google LLC’s <a href="https://magenta.tensorflow.org/datasets/groove">Groove MIDI Dataset</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). See the credits file for drummer, session and take IDs. Other patterns are arranged by style and meter.</p>
  <p>Electric bass, piano, electric guitar (Karoryfer) and acoustic guitar (Iowa) from <a href="https://github.com/nbrosowsky/tonejs-instruments">N. Brosowsky · tonejs-instruments</a> (<a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>) were trimmed, resampled, transposed and mixed. Some bass, electric piano and Clavinet sounds use Frank Wen and Toby Smithe’s <a href="Fluid-license.txt">FluidR3 GM (MIT)</a>. Rhodes combines samples and synthesis. Organ and pad are synthesized. Drum kits use processing and electronic layers.</p>
  <p>Manrope · <a href="OFL.txt" download="OFL.txt">SIL OFL</a>. YAML parsing by js-yaml (<a href="js-yaml-LICENSE.txt">MIT</a>).</p>`;
}
