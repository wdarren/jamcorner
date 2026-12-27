'use strict';

// Stable keys. Each entry holds Traditional Chinese and English in that order.
const messages = {
  pageTitle: ["JamCorner 1.2 · 吉他與貝斯伴奏練習室", "JamCorner 1.2 · Guitar and bass backing tracks"],
  summary: ["為吉他或貝斯自訂和弦、速度與伴奏，調整鼓、貝斯、鍵盤和節奏吉他的混音。", "Play guitar or bass with drums, keys and rhythm guitar. Choose your chords, song length and tempo."],
  ogTitle: ["JamCorner · 吉他與貝斯伴奏練習室", "JamCorner · Guitar and bass backing tracks"],
  ogSummary: ["輸入和弦、設定速度，讓鼓、貝斯、鍵盤與節奏吉他陪你練琴。支援 10 種樂風、移調、循環與 WAV 匯出。", "Enter chords and a tempo to play along with drums, bass, keys and rhythm guitar. Explore 10 styles, transpose, loop and export WAV audio."],
  loading: ["正在載入 JamCorner 音源…", "Loading JamCorner samples…"],
  loadingHint: ["首次開啟需載入約 16 MB 的樂器取樣。載入完成後，點一下播放鍵即可開始練習。", "The first visit downloads about 16 MB of samples. Press Play when the instruments are ready."],
  clipHint: ["按下方的播放鍵，應該會聽到 4 秒的鼓、貝斯與鋼琴。", "Press play below to hear four seconds of drums, bass and piano."],
  testClip: ["四秒測試音樂", "Four-second sound check"],
  markdown: ["Markdown 檔案", "Markdown files"],
  mdHint: ["開啟或另存 Markdown", "Open or save a Markdown file"],
  library: ["我的練習", "My practice"],
  exportWav: ["匯出 WAV", "Export WAV"],
  help: ["使用說明", "Help"],
  styles: ["所有樂風", "All styles"],
  style: ["樂風", "Style"],
  tapHint: ["跟著節拍拍點測速", "Tap along to set the tempo"],
  tap: ["拍點測速", "Tap tempo"],
  slower: ["減慢速度", "Slow down"],
  faster: ["加快速度", "Speed up"],
  lock: ["鎖定 BPM", "Lock BPM"],
  lockHint: ["切換樂風時鎖定速度", "Keep the tempo when switching styles"],
  tempo: ["速度", "Tempo"],
  rhythm: ["節奏", "Rhythm"],
  intensity: ["演奏強度", "Intensity"],
  soft: ["輕柔", "Soft"],
  standard: ["標準", "Standard"],
  strong: ["強勁", "Strong"],
  fills: ["鼓過門", "Fills"],
  off: ["關閉", "Off"],
  fill4: ["每 4 小節", "Every 4 bars"],
  fill8: ["每 8 小節", "Every 8 bars"],
  fill12: ["每 12 小節", "Every 12 bars"],
  bass: ["貝斯走位", "Bass"],
  follow: ["跟隨樂風", "Style"],
  root: ["根音", "Root"],
  meter: ["拍號", "Meter"],
  details: ["演奏細節", "Performance"],
  density: ["編曲密度", "Density"],
  simpleHint: ["精簡鼓點、根音及長音", "Sparse drums, root notes and sustained chords"],
  standardHint: ["保留樂風原有的編曲", "Use the original arrangement"],
  richHint: ["加入鬼音、切分與貝斯銜接", "Add ghost notes, syncopation and bass runs"],
  tightHint: ["對齊節拍", "Play exactly on the grid"],
  naturalHint: ["自然的時差和力度", "Vary timing and dynamics slightly"],
  looseHint: ["更明顯的時差和力度", "Vary timing and dynamics more"],
  autoSwing: ["自動 Swing", "Automatic swing"],
  restoreSwing: ["還原樂風原本的律動", "Restore the rhythm’s default swing"],
  auto: ["自動", "Auto"],
  swing: ["Swing 比例", "Swing ratio"],
  chords: ["和弦進行", "Chords"],
  bulk: ["整段編輯", "Edit all"],
  less: ["減少小節", "Remove a bar"],
  countBars: ["小節數", "Number of bars"],
  bars: ["小節", "bars"],
  more: ["增加小節", "Add a bar"],
  transpose: ["移調", "Transpose"],
  abHint: ["設定 A–B 片段", "Choose the first and last bars"],
  ab: ["A–B 循環", "A–B loop"],
  undo: ["復原", "Undo"],
  redo: ["重做", "Redo"],
  gridHint: ["點小節可逐拍換和弦、插入或複製", "Tap a bar to edit beats, insert or copy."],
  full: ["全曲", "All bars"],
  playAs: ["我彈的樂器", "I play"],
  guitarRole: ["吉他模式，預設由貝斯伴奏", "Play guitar with bass backing by default"],
  bassRole: ["貝斯模式，預設由節奏吉他伴奏", "Play bass with rhythm guitar backing by default"],
  mixer: ["混音器", "Mixer"],
  soundHint: ["測試聲音與切換播放方式", "Test audio and change playback mode"],
  sound: ["測試聲音", "Sound check"],
  resetMixer: ["重設混音器", "Reset mixer"],
  reset: ["重設", "Reset"],
  controls: ["播放控制", "Playback controls"],
  home: ["回到開頭", "Back to start"],
  play: ["播放", "Play"],
  playHint: ["播放（空白鍵）", "Play (Space)"],
  pause: ["暫停", "Pause"],
  pauseHint: ["暫停（空白鍵）", "Pause (Space)"],
  loop: ["循環播放", "Loop"],
  current: ["目前和弦", "Current chord"],
  seek: ["播放位置", "Playback position"],
  count: ["預備拍", "Count-in"],
  countHint: ["從頭播放前預備一小節", "Count in one bar before playback"],
  click: ["節拍器", "Metronome"],
  close: ["關閉視窗", "Close dialog"],
  switchLang: ["切換至英文", "Switch to Traditional Chinese"],
  noStorage: ["這次已切換語言，瀏覽器無法儲存偏好。", "Language changed for this visit. Your browser could not save the preference."],
  again: ["再拍一下測速", "Tap again to set the tempo"],
  position: ["{0} 小節 · {1}", "Bar {0} · {1}"],
  bar: ["第 {0} 小節", "Bar {0}"],
  beat: ["第 {0} 拍", "Beat {0}"],
  oneBar: ["1 小節", "1 bar"],
  nBars: ["{0} 小節", "{0} bars"],
  oneStep: ["{0} 半音", "{0} semitone"],
  steps: ["{0} 半音", "{0} semitones"],
  transposeAll: ["整首移調", "Transpose song"],
  abIntro: ["選擇起點和終點小節。播放與 WAV 匯出都會使用這段範圍。", "Choose the first and last bars. Playback and WAV export both use this range."],
  from: ["A 起點", "A · First bar"],
  to: ["B 終點", "B · Last bar"],
  clearLoop: ["恢復全曲", "All bars"],
  applyLoop: ["套用循環", "Set loop"],
  transposeIntro: ["以原調為基準，切換樂風時會保留移調。選「回原調」再套用即可還原。", "Transpose from the original key. Changing styles keeps this setting. Choose Original key and press Apply to reset."],
  lower: ["降半音", "Down one semitone"],
  raise: ["升半音", "Up one semitone"],
  original: ["回原調", "Original key"],
  apply: ["套用", "Apply"],
  waltz: ["搭配 3/4 拍可練習爵士華爾滋", "Try Jazz Waltz in 3/4"],
  compound: ["每拍為附點四分音符", "One dotted quarter note per beat"],
  simple: ["每拍為四分音符", "One quarter note per beat"],
  groups: ["每小節 {0} 大拍，每拍 3 個八分音符", "{0} beats per bar, each worth three eighth notes"],
  beats: ["每小節 {0} 拍", "{0} beats per bar"],
  lead: ["從頭播放前預備一小節（{0} 拍）", "Count in one bar ({0} beats) from the start"],
  locked: ["已鎖定 BPM，仍可手動調整", "Tempo locked across styles. You can still adjust it manually."],
  unlocked: ["依樂風帶入建議速度", "Use the suggested tempo for each style"],
  lockOn: ["已鎖定 BPM，換樂風時保留速度", "Tempo locked across styles"],
  lockOff: ["已解鎖 BPM", "Tempo unlocked"],
  meterChange: ["變更拍號", "Change meter"],
  meterLoss: ["改為 {0} 後，部分和弦會落在同一拍。重疊的和弦只會保留一個，之後可以按「復原」。", "In {0}, some chords will land on the same beat. Only one will remain on each beat. You can undo this change."],
  cancel: ["取消", "Cancel"],
  tone: ["{0} 音色", "{0} sound"],
  volume: ["{0} 音量", "{0} volume"],
  mute: ["靜音", "Mute"],
  solo: ["獨奏", "Solo"],
  enabled: ["{0}已開啟", "{0} on"],
  disabled: ["{0}已關閉", "{0} off"],
  beatHint: ["選一拍再換和弦，橫線代表延續前一拍", "Pick a beat, then a chord. A dash holds the previous chord."],
  chord: ["和弦", "Chord"],
  hold: ["延續", "Hold"],
  listen: ["試聽", "Listen"],
  major: ["大三", "Maj"],
  barTools: ["小節操作", "Bar tools"],
  copy: ["複製", "Copy"],
  paste: ["貼上", "Paste"],
  before: ["插入前方", "Insert before"],
  after: ["插入後方", "Insert after"],
  duplicate: ["複製一節", "Duplicate"],
  delete: ["刪除", "Delete"],
  next: ["套用並下一格", "Apply & next"],
  examples: ["可輸入 F#m7、Bb、C/E 等和弦。", "Try F#m7, Bb or C/E."],
  firstBeat: ["請檢查和弦，第一拍不可留白。", "Check the chord. Beat 1 needs a chord."],
  copied: ["已複製，點另一小節可貼上", "Copied. Tap another bar to paste."],
  pasted: ["已貼上，請按套用儲存。", "Pasted. Press Apply to save."],
  removed: ["已刪除小節，可按復原", "Bar deleted. Use Undo to restore it."],
  duplicated: ["已複製到下一小節", "Copied to the next bar"],
  tryExample: ["試用範例", "Try example"],
  repeat: ["重複一遍", "Repeat once"],
  pair: ["一節兩和弦", "Two chords per bar"],
  amLoop: ["Am 循環", "Am loop"],
  blues: ["12 小節藍調", "12-bar blues"],
  jazz: ["爵士 ii–V–I", "Jazz ii–V–I"],
  libraryHint: ["練習含逐拍和弦、節奏、音色與循環範圍，僅保存在這個瀏覽器。", "Practice sessions include chords, rhythms, sounds and loop points. They stay in this browser."],
  session: ["練習名稱", "Session name"],
  saveSession: ["儲存目前練習", "Save current session"],
  storageFailed: ["瀏覽器無法儲存", "Could not save in this browser"],
  saved: ["已儲存至我的練習", "Saved to My practice"],
  confirmDelete: ["確認刪除", "Confirm delete"],
  enableTrack: ["請先開啟至少一條音軌", "Turn up at least one unmuted track"],
  exportFailed: ["匯出失敗，請減少小節數再試。", "Export failed. Try fewer bars."],
  mode: ["伴奏播放方式", "Playback mode"],
  continuous: ["連續播放", "Continuous"],
  compatible: ["相容播放", "Compatibility"],
  troubleshoot: ["如果測試音樂有聲音，伴奏卻沒有，請切換播放方式再試一次。若兩者都無聲，請檢查媒體音量和藍牙輸出裝置。", "If you hear the test clip but no backing track, switch modes and try again. If both are silent, check your media volume and Bluetooth output."],
  playTrack: ["播放伴奏", "Play backing track"],
  nativeHint: ["使用瀏覽器的 WAV 播放器。適合連續播放無聲時使用，長時間循環可能有短暫間隔。", "Use the browser’s WAV player if Continuous mode is silent. Loops may have a short gap."],
  liveHint: ["音軌共用播放時鐘，預備拍只在開頭響一次。可即時調整音量。", "Tracks share one clock. The count-in plays once at the start. Adjust levels as you play."],
  openMd: ["開啟 .md", "Open .md"],
  saveMd: ["另存 .md", "Save .md"],
  openHint: ["選擇和弦譜，或直接貼上 Markdown。載入前可以先確認小節和速度。", "Choose a chart or paste Markdown. Check the bar count and tempo before loading."],
  browse: ["選擇檔案", "Choose file"],
  noFile: ["尚未選取檔案", "No file chosen"],
  mdBody: ["Markdown 內容", "Markdown text"],
  load: ["載入練習", "Load chart"],
  fileSize: ["請選擇 512 KB 以內的檔案。", "Choose a file up to 512 KB."],
  encoding: ["無法讀取，請使用 UTF-8 編碼的 Markdown 檔。", "Could not read the file. Use a UTF-8 Markdown file."],
  demoNote: ["練習 Am Pentatonic", "Practice the A minor pentatonic scale."],
  loaded: ["已載入 {0} · {1}", "Loaded {0} · {1}"],
  saveHint: ["另存完整和弦譜、移調、演奏及混音設定。原有筆記和自訂欄位會保留。", "Save chords, transposition, performance and mixer settings. Existing notes and custom fields stay in the file."],
  title: ["曲名", "Song title"],
  preview: ["檔案預覽", "File preview"],
  output: ["另存內容", "Markdown to save"],
  downloadMd: ["下載 .md", "Download .md"],
  needTitle: ["請輸入曲名。", "Enter a song title."],
  downloaded: ["已送出下載 · {0}", "Download started · {0}"],
  audioError: ["瀏覽器未能播放伴奏，請先測試聲音，或改用「連續播放」。", "Playback failed. Try Sound check or switch to Continuous mode."],
  fallback: ["已改用相容播放", "Switched to Compatibility mode"],
  muted: ["所有音軌都已靜音，請按混音器的「重設」。", "All tracks are silent. Press Reset in the mixer."],
  nextBar: ["將在下一小節切換", "Switching at the next bar"],
  testFirst: ["請先在混音器測試聲音。", "Try Sound check in the mixer first."],
  badYaml: ["YAML 設定有誤，請檢查縮排、冒號及重複的欄位。", "Check YAML indentation, colons and duplicate fields."],
  yamlFormat: ["請用「欄位名稱: 值」設定 YAML。", "Use one field name and value per YAML entry, such as bpm: 80."],
  mdSize: ["請選擇 512 KB 以內的 Markdown 文件。", "Choose a Markdown file up to 512 KB."],
  yamlEnd: ["YAML 設定缺少結尾的 ---。", "End the YAML header with --- on its own line."],
  singleSection: ["請將和弦合併至同一個 ## Chords 段落。", "Put all the chords in one ## Chords section."],
  empty: ["Chords 段落沒有和弦。", "The Chords section is empty."],
  badField: ["請檢查 YAML 的 {0} 設定。", "Check the YAML setting for {0}."],
  barError: ["請檢查第 {0} 小節的和弦或拍數。{1} 每小節最多 {2} 拍。", "Check the chords and beat count in bar {0}. In {1}, each bar can have up to {2} beats."],
  tooMany: ["最多支援 64 小節，請縮短和弦進行。", "Shorten the progression to 64 bars or fewer."],
  tooFew: ["請至少輸入 1 小節。", "Enter at least one bar."],
  yamlKeep: ["無法完整保留 YAML 的 {0} 欄位。請使用每行一個欄位的格式。", "Cannot preserve the YAML field {0}. Use one field per line."],
  onlyChords: ["請確認 ## Chords 中只包含和弦進行。", "Use only chord progressions under ## Chords."],
  badBar: ["請檢查第 {0} 小節，每小節最多 {1} 拍，第一拍要有和弦。", "Check bar {0}. Use up to {1} beats and put a chord on beat 1."],
  length: ["請輸入 1 至 64 小節", "Enter 1 to 64 bars."],
  missing: ["找不到和弦。請在 ## Chords 下方寫入 | Am | F | C | G |。", "No chords found. Add | Am | F | C | G | under ## Chords."],
  bulkHint: ["空格分隔小節。用中括號逐拍輸入，句點延續前一拍。4/4 拍例子 <b>[Am . F .] C G</b>。也可以用直線分隔小節，如 <b>| Am F | C G |</b>，兩個和弦會平分一小節，奇數拍時前段多一拍。", "Separate bars with spaces. Use brackets for individual beats and a dot to hold a chord. In 4/4, try <b>[Am . F .] C G</b>. With bar lines, <b>| Am F | C G |</b> splits each bar in two. On odd meters, the first chord gets the extra beat."],
  onLabel: ["{0} {1}", "{1} {0}"],
  helpTitle: ["JamCorner 1.2 使用說明", "JamCorner 1.2 Guide"],
  list: ["，", ", "],
  allowed: ["{0}（{1}）", "{0} ({1})"],
  optionSeparator: ["、", ", "],
};

const languageKey = 'jamcorner.language';
function preferredLanguage(saved, browserLanguage) {
  if (saved === 'zh-Hant' || saved === 'en') return saved;
  return /^zh(?:-|$)/i.test(browserLanguage) ? 'zh-Hant' : 'en';
}
function initialLanguage() {
  let saved;
  try { saved = localStorage.getItem(languageKey); } catch {}
  return preferredLanguage(saved, globalThis.navigator?.language);
}
let language = initialLanguage();

function switchLanguage() {
  language = language === 'en' ? 'zh-Hant' : 'en';
  try {
    localStorage.setItem(languageKey, language);
    return true;
  } catch {
    return false;
  }
}

function tr(key, ...args) {
  const value = messages[key][language === 'en' ? 1 : 0];
  return args.length ? value.replace(/\{(\d+)\}/g, (_, index) => args[index]) : value;
}
function barCount(n) {
  return tr(n === 1 ? 'oneBar' : 'nBars', n);
}
function stepCount(n) {
  return tr(Math.abs(n) === 1 ? 'oneStep' : 'steps', (n > 0 ? '+' : '') + n);
}

function localizePage() {
  document.documentElement.lang = language;
  for (const el of document.querySelectorAll('[data-i18n]')) {
    for (const binding of el.getAttribute('data-i18n').split(' ')) {
      const [target, key] = binding.split('=');
      if (target === 'text') {
        // Only replace the direct label. Keep icons, form controls and event handlers.
        const text = Array.from(el.childNodes).find(node => node.nodeType === 3 && node.data.trim());
        text.data = tr(key);
      } else {
        el.setAttribute(target, tr(key));
      }
    }
  }
}
