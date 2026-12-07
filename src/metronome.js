function createTapTempo() {
  let times = [];
  return {
    reset() { times = []; },
    add(time) {
      if (!Number.isFinite(time)) return {kind: 'ignored'};
      const previous = times.at(-1);
      let restarted = false;
      if (previous !== undefined) {
        const interval = time - previous;
        if (interval < 180) return {kind: 'ignored'};
        if (interval < 250 || interval > 3000) {
          times = [];
          restarted = true;
        }
      }
      times.push(time);
      if (times.length > 6) times.shift();
      if (times.length === 1) return {kind: 'waiting', restarted};
      const intervals = times.slice(1).map((at, index) => at - times[index]);
      const sorted = [...intervals].sort((a, b) => a - b);
      const middle = Math.floor(sorted.length / 2);
      const median = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
      return {kind: 'measured', bpm: Math.round(60000 / median), ready: intervals.length >= 3};
    }
  };
}
if (typeof module !== 'undefined' && module.exports) module.exports = {createTapTempo};

function createMetronome({audioReady, context, tone}) {
  const view = document.getElementById('metronomeView');
  const find = selector => view.querySelector(selector);
  const tempo = find('#metroTempo');
  const settingsPanel = find('#metroSettingsPanel');
  const tempoPanel = find('#metroTempoPanel');
  const tempoEntry = find('#metroOpenTempos');
  const tempoTabs = find('#metroTempoGroups');
  const tempoList = find('#metroTempoList');
  const presetTempo = find('#metroPresetTempo');
  const sheet = find('#metroSheet');
  const settingsButton = find('#metroSettings');
  const numerator = find('#metroNumerator');
  const denominator = find('#metroDenominator');
  const presets = [...view.querySelectorAll('[data-meter]')];
  const beats = find('#metroBeats');
  const light = find('.metro-dial-light');
  const status = find('#metroStatus');
  const main = find('#metroMain');
  const tapPanel = find('#metroTapPanel');
  const tapTarget = find('#metroTapTarget');
  const tapResult = find('#metroTapResult');
  const tapHint = find('#metroTapHint');
  const tapApply = find('#metroTapApply');
  const storageKey = 'cello-notebook-metronome-v1';
  const denominators = [2, 4, 8, 16];
  const subdivisions = [1, 2, 3, 4];
  const defaultBpm = 60;
  let settings = { bpm: defaultBpm, numerator: 4, denominator: 4, subdivision: 1 };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Number.isInteger(saved.numerator) && saved.numerator >= 1 && saved.numerator <= 12
      && denominators.includes(saved.denominator) && subdivisions.includes(saved.subdivision)) {
      const {numerator, denominator, subdivision} = saved;
      settings = {...settings, numerator, denominator, subdivision};
    }
  } catch {}

  // Representative practice tempos from the documented reference ranges.
  const tempoGroups = [
    {"label":"慢速","items":[
      {"term":"Grave","name":"庄板","min":25,"max":45,"bpm":35},
      {"term":"Largo","name":"广板","min":40,"max":60,"bpm":50},
      {"term":"Lento","name":"慢板","min":45,"max":60,"bpm":53},
      {"term":"Larghetto","name":"小广板","min":60,"max":66,"bpm":63},
      {"term":"Adagio","name":"柔板","min":66,"max":76,"bpm":71},
      {"term":"Andante","name":"行板","min":76,"max":108,"bpm":92},
      {"term":"Andantino","name":"小行板","min":80,"max":108,"bpm":94}
    ]},
    {"label":"中速","items":[
      {"term":"Moderato","name":"中板","min":108,"max":120,"bpm":114}
    ]},
    {"label":"快速","items":[
      {"term":"Allegretto","name":"小快板","min":112,"max":120,"bpm":116},
      {"term":"Allegro","name":"快板","min":120,"max":168,"bpm":144},
      {"term":"Vivace","name":"活板","min":168,"max":176,"bpm":172},
      {"term":"Presto","name":"急板","min":168,"max":200,"bpm":184},
      {"term":"Prestissimo","name":"最急板","min":200,"max":240,"bpm":220}
    ]}
  ];
  tempoTabs.innerHTML = tempoGroups.map(({label},index) =>
    `<button type="button" data-tempo-group="${index}" aria-pressed="false">${label}</button>`).join('');
  let draftBpm;

  function showTempoGroup(index) {
    for (const button of tempoTabs.children) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.tempoGroup) === index));
    }
    tempoList.innerHTML = tempoGroups[index].items.map(({term,name,min,max,bpm}) => `
      <button type="button" class="metro-tempo-option" data-bpm="${bpm}" aria-pressed="${bpm === draftBpm}">
        <span><strong>${term} ${name}</strong><small>参考 ${min}–${max} BPM</small></span>
        <span class="metro-tempo-value">${bpm} BPM</span>
      </button>`).join('');
    tempoList.scrollTop = 0;
  }

  function showSettingsPanel() {
    tempoPanel.hidden = true;
    settingsPanel.hidden = false;
    sheet.setAttribute('aria-labelledby','metroSheetTitle');
    presetTempo.textContent = draftBpm + ' BPM';
    sheet.scrollTop = 0;
  }

  function backFromTempos() {
    showSettingsPanel();
    tempoEntry.focus();
  }

  tempoEntry.onclick = () => {
    const index = Math.max(0,tempoGroups.findIndex(group => group.items.some(item => item.bpm === draftBpm)));
    settingsPanel.hidden = true;
    tempoPanel.hidden = false;
    sheet.setAttribute('aria-labelledby','metroTempoTitle');
    sheet.scrollTop = 0;
    showTempoGroup(index);
    tempoTabs.children[index].focus();
  };
  tempoTabs.onclick = event => {
    const button = event.target.closest('[data-tempo-group]');
    if (button) showTempoGroup(Number(button.dataset.tempoGroup));
  };
  tempoList.onclick = event => {
    const button = event.target.closest('[data-bpm]');
    if (!button) return;
    draftBpm = Number(button.dataset.bpm);
    backFromTempos();
  };
  find('#metroBackFromTempos').onclick = backFromTempos;
  sheet.addEventListener('cancel', event => {
    if (!tempoPanel.hidden) {
      event.preventDefault();
      backFromTempos();
    }
  });

  const compound = (top, bottom) => bottom === 8 && [6, 9, 12].includes(top);
  const beatCount = () => settings.numerator / (compound(settings.numerator, settings.denominator) ? 3 : 1);
  const option = value => new Option(value, value);
  numerator.replaceChildren(...Array.from({length: 12}, (_, i) => option(i + 1)));
  denominator.replaceChildren(...denominators.map(option));

  let pending = false;
  let generation = 0;
  let playback = null;
  let frame;
  let activeBeat;
  const nodes = new Set();

  function markBeat(index) {
    if (activeBeat === index) return;
    beats.children[activeBeat]?.classList.remove('is-current');
    beats.children[index]?.classList.add('is-current');
    activeBeat = index;
  }

  function render() {
    tempo.value = settings.bpm;
    find('#metroMeter').textContent = settings.numerator + '/' + settings.denominator;
    find('#metroDivision').textContent = '每拍 ' + settings.subdivision + ' 下';
    beats.replaceChildren(...Array.from({length: beatCount()}, (_, i) => {
      const dot = document.createElement('span');
      dot.textContent = i + 1;
      return dot;
    }));
    activeBeat = -1;
  }

  function renderPlay() {
    const running = pending || playback;
    find('#metroPlayIcon').textContent = running ? '■' : '▶';
    find('#metroPlayLabel').textContent = running ? '停止' : '开始';
  }

  function clearSchedule() {
    cancelAnimationFrame(frame);
    for (const node of nodes) {
      try { node.stop(); } catch {}
    }
    nodes.clear();
    markBeat(-1);
    light.style.opacity = 0;
  }

  function stop(message = '') {
    generation++;
    pending = false;
    playback = null;
    clearSchedule();
    renderPlay();
    status.textContent = message;
  }

  function pump() {
    const run = playback;
    if (run.audio.state !== 'running') {
      stop('音频已中断，请点「开始」重新打拍。');
      return;
    }
    const now = run.audio.currentTime;
    const elapsed = Math.floor((now - run.start) / run.interval);
    if (elapsed >= 0) {
      const beatTime = (now - run.start) / run.beatDuration;
      const beatNumber = Math.floor(beatTime);
      const beat = beatNumber % run.beats;
      const phase = beatTime - beatNumber;
      markBeat(beat);
      // Count sides across bar lines so odd meters still alternate.
      light.dataset.side = run.beats === 1 ? 'full' : beatNumber % 2 === 0 ? 'left' : 'right';
      light.classList.toggle('is-accent', run.beats > 1 && beat === 0);
      const flashProgress = phase * run.beatDuration / run.flashDuration;
      // Ease both ends so switching halves never starts with a jump in brightness.
      const fade = Math.max(0, Math.min(flashProgress / .18, 1, (1 - flashProgress) / .55));
      const pulse = run.beats === 1 ? Math.sin(Math.PI * phase) ** 2 : fade * fade * (3 - 2 * fade);
      light.style.opacity = pulse;
    }

    // Use the audio clock for exact spacing. Skip ticks missed during a stalled frame.
    run.next = Math.max(run.next, elapsed + 1);
    while (run.start + run.next * run.interval <= now + .12) {
      const tick = run.next++;
      const start = run.start + tick * run.interval;
      const beat = Math.floor(tick / settings.subdivision) % run.beats;
      const offbeat = tick % settings.subdivision !== 0;
      const level = offbeat ? .24 : beat === 0 ? .52 : .42;
      const node = tone(offbeat ? 560 : beat === 0 ? 1500 : 960, start, offbeat ? .04 : .065, true, level);
      nodes.add(node);
      node.addEventListener('ended', () => nodes.delete(node), {once: true});
    }
    frame = requestAnimationFrame(pump);
  }

  function schedule(audio) {
    const beatDuration = 60 / settings.bpm;
    playback = {
      audio, start: audio.currentTime + .07, next: 0, beats: beatCount(),
      beatDuration, flashDuration: Math.min(.62, beatDuration * .96),
      interval: beatDuration / settings.subdivision
    };
    pump();
  }

  function update(next) {
    if (Object.keys(next).every(key => settings[key] === next[key])) {
      tempo.value = settings.bpm;
      return;
    }
    const audio = playback?.audio;
    if (audio) clearSchedule();
    const previous = settings;
    settings = {...settings, ...next};
    const {numerator, denominator, subdivision} = settings;
    if (previous.numerator !== numerator || previous.denominator !== denominator || previous.subdivision !== subdivision) {
      try { localStorage.setItem(storageKey, JSON.stringify({numerator, denominator, subdivision})); } catch {}
    }
    render();
    if (audio) schedule(audio);
  }

  function setTempo(value) {
    update({bpm: Number.isInteger(value) ? Math.min(240, Math.max(20, value)) : settings.bpm});
  }

  const tapMeter = createTapTempo();
  let measuredBpm = null;
  function resetTap() {
    tapMeter.reset();
    measuredBpm = null;
    tapResult.textContent = '等待敲击';
    tapHint.textContent = '连续敲击至少 4 下，获得较稳定的速度。';
    tapApply.disabled = true;
  }
  function closeTap() {
    if (tapPanel.hidden) return;
    tapPanel.hidden = true;
    main.hidden = false;
    resetTap();
  }
  function recordTap(time) {
    const result = tapMeter.add(time);
    if (result.kind === 'ignored') return;
    if (result.kind === 'waiting') {
      measuredBpm = null;
      tapApply.disabled = true;
      tapResult.textContent = '继续敲击';
      tapHint.textContent = result.restarted ? '间隔超出 20–240 BPM，已重新计数。' : '继续敲击，至少需要 4 下。';
      return;
    }
    measuredBpm = result.bpm;
    tapResult.textContent = measuredBpm + ' BPM';
    tapApply.disabled = !result.ready;
    tapHint.textContent = result.ready ? '测得速度可用于节拍器；继续敲击会更新结果。' : '继续敲击，至少需要 4 下。';
  }
  find('#metroOpenTap').onclick = () => {
    resetTap();
    main.hidden = true;
    tapPanel.hidden = false;
    tapTarget.focus();
  };
  tapTarget.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    recordTap(event.timeStamp);
  });
  document.addEventListener('keydown', event => {
    if (tapPanel.hidden || view.hidden || event.repeat || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('input,textarea,select,[contenteditable=true]')) return;
    if (event.code !== 'KeyT' && event.code !== 'Space') return;
    if (target?.closest('button,a') && target !== tapTarget) return;
    event.preventDefault();
    recordTap(event.timeStamp);
  });
  find('#metroTapReset').onclick = resetTap;
  find('#metroTapBack').onclick = () => { closeTap(); find('#metroOpenTap').focus(); };
  tapApply.onclick = () => {
    if (measuredBpm === null || tapApply.disabled) return;
    setTempo(measuredBpm);
    closeTap();
    status.textContent = '已采用 ' + settings.bpm + ' BPM' + (playback ? '，从第一拍重新开始。' : '。');
    find('#metroOpenTap').focus();
  };

  tempo.addEventListener('change', () => setTempo(/^\d+$/.test(tempo.value) ? Number(tempo.value) : NaN));
  tempo.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) tempo.blur();
  });
  find('#metroSlower').onclick = () => setTempo(settings.bpm - 1);
  find('#metroFaster').onclick = () => setTempo(settings.bpm + 1);
  view.querySelectorAll('[data-metro-step]').forEach(button => {
    button.onclick = () => setTempo(settings.bpm + Number(button.dataset.metroStep));
  });

  find('#metroPlay').onclick = async () => {
    if (pending || playback) {
      stop();
      return;
    }
    const token = ++generation;
    pending = true;
    renderPlay();
    status.textContent = '';
    try {
      await audioReady();
      if (token !== generation) return;
      pending = false;
      schedule(context());
    } catch {
      if (token === generation) stop('无法启动音频，请点「开始」重试。');
    }
  };

  function selectSubdivision(value) {
    find('input[name="metroSubdivision"][value="' + value + '"]').checked = true;
  }

  function renderDraftMeter() {
    const top = Number(numerator.value);
    const bottom = Number(denominator.value);
    for (const button of presets) {
      button.setAttribute('aria-pressed', String(button.dataset.meter === top + '/' + bottom));
    }
    const isCompound = compound(top, bottom);
    const unit = isCompound ? '附点四分音符' : {2: '二分音符', 4: '四分音符', 8: '八分音符', 16: '十六分音符'}[bottom];
    find('#metroBeatUnit').textContent = '每小节 ' + (isCompound ? top / 3 : top) + ' 拍 · ' + unit + '为一拍';
  }

  let draftCompound;
  function changeDraftMeter() {
    const nextCompound = compound(Number(numerator.value), Number(denominator.value));
    if (nextCompound !== draftCompound) selectSubdivision(nextCompound ? 3 : 1);
    draftCompound = nextCompound;
    renderDraftMeter();
  }

  settingsButton.onclick = () => {
    draftBpm = settings.bpm;
    showSettingsPanel();
    numerator.value = settings.numerator;
    denominator.value = settings.denominator;
    draftCompound = compound(settings.numerator, settings.denominator);
    selectSubdivision(settings.subdivision);
    renderDraftMeter();
    sheet.showModal();
  };
  find('#metroCancel').onclick = () => sheet.close();
  for (const button of presets) {
    button.onclick = () => {
      const [top, bottom] = button.dataset.meter.split('/');
      numerator.value = top;
      denominator.value = bottom;
      changeDraftMeter();
    };
  }
  numerator.onchange = denominator.onchange = changeDraftMeter;
  find('#metroForm').onsubmit = event => {
    event.preventDefault();
    if (settingsPanel.hidden) return;
    update({
      bpm: draftBpm,
      numerator: Number(numerator.value),
      denominator: Number(denominator.value),
      subdivision: Number(find('input[name="metroSubdivision"]:checked').value)
    });
    sheet.close();
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (pending || playback)) stop('离开页面时已停止。');
  });
  window.addEventListener('pagehide', () => stop());
  window.addEventListener('pageshow', event => {
    if (event.persisted && !view.hidden) setTempo(defaultBpm);
  });
  render();
  return {
    show() {
      if (view.hidden) setTempo(defaultBpm);
      document.body.classList.add('metronome-mode');
      view.hidden = false;
    },
    hide() {
      if (view.hidden) return;
      stop();
      closeTap();
      sheet.close();
      view.hidden = true;
      document.body.classList.remove('metronome-mode');
    }
  };
}
