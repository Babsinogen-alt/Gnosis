/* Gnosis — Reusable Voice Dictation (Speech-to-Text) & Offline Voice Memo Recorder */
const VoiceTools = (() => {
  /* Attach Speech-to-Text dictation button to any textarea */
  function attachDictation(btnEl, textareaEl, onUpdate) {
    if (!btnEl || !textareaEl) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      btnEl.addEventListener('click', () => {
        if (window.toast) window.toast('Voice-to-text is not supported in this browser — use your keyboard microphone');
      });
      return;
    }
    let rec = null;
    let active = false;
    btnEl.addEventListener('click', () => {
      if (active && rec) {
        rec.stop();
        return;
      }
      rec = new SR();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = navigator.language || 'en-US';
      rec.onstart = () => {
        active = true;
        btnEl.textContent = ' Stop dictation';
        btnEl.classList.add('danger');
        if (window.toast) window.toast(' Listening… speak your notes');
      };
      rec.onresult = (e) => {
        let chunk = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) chunk += e.results[i][0].transcript + ' ';
        }
        if (chunk) {
          const sep = textareaEl.value && !/\s$/.test(textareaEl.value) ? ' ' : '';
          textareaEl.value += sep + chunk.trim();
          if (onUpdate) onUpdate(textareaEl.value);
        }
      };
      rec.onerror = () => {
        active = false;
        btnEl.textContent = ' Dictate';
        btnEl.classList.remove('danger');
      };
      rec.onend = () => {
        active = false;
        btnEl.textContent = ' Dictate';
        btnEl.classList.remove('danger');
      };
      try { rec.start(); } catch (err) {}
    });
  }

  /* Render & wire an offline IndexedDB Voice Memo / Upload bar */
  function wireAudioWidget(container, initialFileId, onSaved) {
    if (!container) return;
    let currentFileId = initialFileId || null;
    let mediaRecorder = null;
    let chunks = [];

    function render() {
      container.innerHTML = `
        <div class="audio-bar">
          <div class="row space-between">
            <div class="small">
              <strong>${Icon('mic')} Offline Audio Recording</strong>
              <span class="muted"> · Record talk/session voice memo or attach audio (saved 100% offline)</span>
            </div>
            <div class="row" style="gap:6px">
              <button type="button" class="btn secondary small" data-rec-btn>${Icon('record')} Record memo</button>
              <label class="btn secondary small" style="margin:0;cursor:pointer">
                ${Icon('paperclip')} Upload audio
                <input type="file" accept="audio/*" data-aud-upload style="display:none">
              </label>
              ${currentFileId ? '<button type="button" class="btn small" data-aud-play>' + Icon('play') + ' Play</button>' : ''}
            </div>
          </div>
          <audio data-aud-player controls style="width:100%;margin-top:8px;display:none"></audio>
        </div>`;

      const recBtn = container.querySelector('[data-rec-btn]');
      const upIn = container.querySelector('[data-aud-upload]');
      const playBtn = container.querySelector('[data-aud-play]');
      const player = container.querySelector('[data-aud-player]');

      recBtn.addEventListener('click', async () => {
        if (mediaRecorder && mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
          return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          if (window.toast) window.toast('Microphone recording requires HTTPS or localhost');
          return;
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          chunks = [];
          mediaRecorder = new MediaRecorder(stream);
          mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
          mediaRecorder.onstop = async () => {
            stream.getTracks().forEach((t) => t.stop());
            const blob = new Blob(chunks, { type: mediaRecorder.mimeType || 'audio/webm' });
            currentFileId = 'voice-' + Store.uid();
            await Store.putFile(currentFileId, blob);
            if (onSaved) onSaved(currentFileId);
            if (window.toast) window.toast('Voice recording saved offline');
            render();
          };
          mediaRecorder.start();
          recBtn.textContent = ' Stop & Save';
          recBtn.classList.remove('secondary');
          recBtn.classList.add('danger');
          if (window.toast) window.toast(' Recording audio offline…');
        } catch (err) {
          if (window.toast) window.toast('Microphone permission denied or unavailable');
        }
      });

      upIn.addEventListener('change', async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        currentFileId = 'audio-' + Store.uid();
        await Store.putFile(currentFileId, f);
        if (onSaved) onSaved(currentFileId);
        if (window.toast) window.toast('Audio file saved offline');
        render();
      });

      if (playBtn) {
        playBtn.addEventListener('click', async () => {
          const blob = await Store.getFile(currentFileId);
          if (!blob) {
            if (window.toast) window.toast('Audio file not found on this device');
            return;
          }
          player.src = URL.createObjectURL(blob);
          player.style.display = 'block';
          player.play();
        });
      }
    }

    render();
  }

  /* Render detected scripture pills beneath any note box */
  function renderDetectedScriptures(container, text) {
    if (!container || typeof Scripture === 'undefined') return;
    const refs = Scripture.extractRefs(text);
    if (!refs.length) {
      container.innerHTML = '<span class="small muted">' + Icon('lightbulb') + ' Tip: Any scripture you type (e.g. <em>Proverbs 3:5</em> or <em>Ezekiel 3:10</em>) is automatically detected and linked to JW Library &amp; Gnosis Study Bible.</span>';
      return;
    }
    container.innerHTML = `
      <div class="detected-refs">
        <span class="small muted" style="font-weight:600">${Icon('book-open')} Detected Scriptures (${refs.length}):</span>
        ${refs.map((r) => `
          <span class="ref-chip-group">
            <a class="chip small-chip" href="#/bible/${encodeURIComponent(r.label)}" title="Study in Gnosis">${r.label}</a>
            <a class="chip small-chip jwl-chip" href="${Scripture.jwFinderUrl(r)}" target="_blank" rel="noopener" title="Open in JW Library / JW.org">JW ${Icon('external')}</a>
          </span>`).join('')}
      </div>`;
  }

  return { attachDictation, wireAudioWidget, renderDetectedScriptures };
})();
