[... earlier output omitted: 3412 lines, 153625 characters dropped from the start ...]
    if (!stormTheme) return;
    cancelStormBackdropTimer();
    stormBackdropGone = true;
    stormLive.classList.remove("albie2-storm-live-on", "albie2-storm-fading");
    root.classList.add("albie2-storm-clear");
    clearStormMatch();
    if (stormFlashFrame) { window.cancelAnimationFrame(stormFlashFrame); stormFlashFrame = 0; }
    stormLive.querySelector(".albie2-storm-flash").style.opacity = "0";
    syncStormLive();
    if (motion === "open") hideFxCanvas();
  }
  function resetStormBackdrop() {
    if (!stormTheme) return;
    cancelStormBackdropTimer();
    stormBackdropGone = false;
    stormLive.classList.remove("albie2-storm-fading");
    root.classList.remove("albie2-storm-clear");
  }
  function scheduleStormBackdrop(immediate) {
    if (!stormTheme) return;
    cancelStormBackdropTimer();
    if (reducedMotion() || typeof panel.animate !== "function") { endStormBackdrop(); return; }
    function fade() {
      stormBackdropTimer = null;
      if (motion !== "open") return;
      if (reducedMotion()) { endStormBackdrop(); return; }
      stormLive.classList.add("albie2-storm-fading");
      root.classList.add("albie2-storm-clear");
      // Remove the backdrop and any remaining effects after the fade.
      var remaining = immediate ? 700 : Math.max(0, 2700 - (performance.now() - settledAt));
      stormBackdropTimer = setTimeout(endStormBackdrop, remaining);
    }
    var settledAt = performance.now();
    if (immediate) fade();
    else stormBackdropTimer = setTimeout(fade, 2000);
  }
  if (stormTheme && window.matchMedia) {
    var stormReduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    var onStormReduce = function () {
      if (reducedMotion() && isOpen()) endStormBackdrop();
    };
    if (stormReduceQuery.addEventListener) stormReduceQuery.addEventListener("change", onStormReduce);
    else if (stormReduceQuery.addListener) stormReduceQuery.addListener(onStormReduce);
  }

  function showSkipButton() {
    skipBtn.hidden = false;
  }
  function showIntroControls() {
    skipBtn.hidden = false;
    closeIntroBtn.hidden = false;
  }
  function hideIntroClose() {
    closeIntroBtn.hidden = true;
  }
  function hideSkipButton() {
    hideIntroClose();
    var hadFocus = document.activeElement === skipBtn || document.activeElement === closeIntroBtn;
    skipBtn.hidden = true;
    if (hadFocus && isOpen()) {
      try { panel.focus({ preventScroll: true }); } catch (e) {}
    }
  }
  function skipIntroByChoice() {
    if (motion !== "opening") return;
    rememberIntroSkip(true);
    settleIntro();
    syncReplay();
  }
  skipBtn.addEventListener("click", function (e) {
    e.preventDefault();
    e.stopPropagation();
    skipIntroByChoice();
  });
  skipBtn.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  function closeDuringIntro() {
    if (motion !== "opening") return;
    // Close straight away, with no close animation, and do not remember this as a skip.
    clearTimeout(motionTimer);
    motionTimer = null;
    stopMotionAnims();
    motion = "closed";
    hideSkipButton();
    panel.classList.remove("albie2-intro", "albie2-open", "albie2-closing");
    root.classList.remove("albie2-is-open");
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
    fxShowDone = false;
    fxLinger = null;
    hideFxCanvas();
    clearShapeStyles();
    setPartsInert(false);
    clearKeyboard();
    if (stormTheme) { cancelStormBackdropTimer(); stormLive.classList.remove("albie2-storm-live-on"); clearStormMatch(); syncStormLive(); }
    avatarBtn.setAttribute("aria-expanded", "false");
    stopAudio();
    pillReturn();
    avatarBtn.focus({ preventScroll: true });
  }
  closeIntroBtn.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  closeIntroBtn.addEventListener("click", function (e) {
    e.preventDefault();
    e.stopPropagation();
    closeDuringIntro();
  });
  replayBtn.addEventListener("click", function () {
    rememberIntroSkip(false);
    syncReplay();
  });
  syncReplay();

  function settleIntro() {
    clearTimeout(motionTimer);
    motionTimer = null;
    hideSkipButton();
    if (motion !== "opening") return;
    motion = "open";
    stopMotionAnims();
    var linger = fxShowDone && fxLinger && !reducedMotion();
    panel.classList.remove("albie2-intro");
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
    if (linger) startFxLinger(); else hideFxCanvas();
    clearShapeStyles();
    setPartsInert(false);
    syncStormLive();
    if (stormTheme) {
      syncStormMatch(stormMatchT, 0, 1, 0.58, 0);
      startStormMatchLoop();
      scheduleStormBackdrop(!fxShowDone);
    }
    focusAfterOpen();
  }
  function focusAfterOpen() {
    clearTimeout(focusTimer);
    focusTimer = setTimeout(function () {
      if (!isOpen() || motion !== "open") return;
      if (panel.contains(document.activeElement) && document.activeElement !== panel) return;
      if (coarseQuery && coarseQuery.matches) panel.focus({ preventScroll: true });
      else input.focus({ preventScroll: true });
    }, 60);
  }
  function finishClose() {
    clearTimeout(motionTimer);
    motionTimer = null;
    if (motion !== "closing") return;
    motion = "closed";
    hideSkipButton();
    syncStormLive();
    stopMotionAnims();
    panel.classList.remove("albie2-open", "albie2-closing");
    root.classList.remove("albie2-is-open");
    pillReturn();
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
    hideFxCanvas();
    clearShapeStyles();
    setPartsInert(false);
  }
  function runClose() {
    var g = shapeGeometry();
    resetDrawCache();
    hideFxCanvas();
    // 1. The contents rush away towards the icon (exact v3 close).
    var parts = [[head, 0], [body, 25], [foot, 55]];
    for (var i = 0; i < parts.length; i++) {
      var node = parts[i][0];
      var nr = node.getBoundingClientRect();
      var dx = (g.iconCx - (nr.left + nr.width / 2)) * 0.35;
      var dy = (g.iconCy - (nr.top + nr.height / 2)) * 0.35;
      play(node, [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(.84)" }
      ], { duration: 190, delay: parts[i][1], easing: "cubic-bezier(.45,0,.7,.4)", fill: "both" });
    }
    // 2. The window and its outline collapse back into the icon as one shape (exact v3 close).
    shellEl.classList.add("albie2-shell-on");
    fillEl.classList.add("albie2-fill-on");
    var SHRINK_START = 40, SHRINK_END = 440;
    runShapeLoop(function (t) {
      var p = 1 - smoother(clamp01((t - SHRINK_START) / (SHRINK_END - SHRINK_START)));
      var s = shapeAt(g, p);
      // Start from the settled border look and brighten into the animated outline.
      var look = 1 - smoother(clamp01(t / 140));
      var out = 1 - smoother(clamp01((t - 400) / 80));
      drawShape(g, s, out, out, look);
      return t >= CLOSE_MS;
    });
  }
  // The launcher pill comes back with a short fade instead of popping in.
  var pillReturnTimer = null;
  function pillReturn() {
    if (reducedMotion()) return;
    root.classList.remove("albie2-pill-return");
    void root.offsetWidth;
    root.classList.add("albie2-pill-return");
    clearTimeout(pillReturnTimer);
    pillReturnTimer = setTimeout(function () { root.classList.remove("albie2-pill-return"); }, 360);
  }
  function openPanel() {
    if (isOpen()) return;
    if (stormTheme) resetStormBackdrop();
    clearTimeout(focusTimer);
    clearTimeout(motionTimer);
    motionTimer = null;
    stopMotionAnims();
    motion = "opening";
    panel.classList.remove("albie2-closing");
    panel.classList.add("albie2-open");
    root.classList.add("albie2-is-open");
    avatarBtn.setAttribute("aria-expanded", "true");
    if (!greeted) {
      greeted = true;
      addAlbie("Hello, friend! I am Albie. Ask me anything and I will make it simple.");
      scroller.scrollTop = 0;
    }
    updateViewport();
    checkVoiceStatus(false);
    if (canAnimate() && introSkipped()) {
      motion = "open";
      if (stormTheme) endStormBackdrop();
      syncStormLive();
      syncReplay();
      focusAfterOpen();
    } else if (canAnimate()) {
      panel.classList.add("albie2-intro");
      setPartsInert(true);
      // Safety net first: the finished state is always reached, even if setup throws or no animation event fires.
      motionTimer = setTimeout(settleIntro, stormTheme ? stormReal(PRELUDE_MS + INTRO_MS) + 150 : INTRO_MS + 150);
      try {
        runIntro();
      } catch (e) {
        settleIntro();
      }
      syncStormLive();
      if (motion === "opening") showIntroControls();
    } else if (typeof panel.animate === "function" && reducedMotion()) {
      motion = "open";
      if (stormTheme) endStormBackdrop();
      play(panel, [{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: "ease-out" });
      motionTimer = setTimeout(function () { motionTimer = null; stopMotionAnims(); }, FADE_MS + 100);
      syncStormLive();
      focusAfterOpen();
    } else {
      motion = "open";
      if (stormTheme) endStormBackdrop();
      syncStormLive();
      focusAfterOpen();
    }
  }
  function closePanel(focusBack) {
    if (motion === "closed" || motion === "closing") {
      if (focusBack !== false && motion === "closing") avatarBtn.focus({ preventScroll: true });
      return;
    }
    clearTimeout(focusTimer);
    clearTimeout(motionTimer);
    motionTimer = null;
    stopMotionAnims();
    hideSkipButton();
    panel.classList.remove("albie2-intro");
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
    clearKeyboard();
    if (stormTheme) { cancelStormBackdropTimer(); stormLive.classList.remove("albie2-storm-live-on"); clearStormMatch(); }
    avatarBtn.setAttribute("aria-expanded", "false");
    stopAudio();
    if (focusBack !== false) avatarBtn.focus({ preventScroll: true });
    var shown = panel.classList.contains("albie2-open");
    if (shown && typeof panel.animate === "function") {
      motion = "closing";
      panel.classList.add("albie2-closing");
      if (reducedMotion()) {
        play(panel, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-in", fill: "both" });
        motionTimer = setTimeout(finishClose, 240);
      } else {
        setPartsInert(true);
        runClose();
        motionTimer = setTimeout(finishClose, CLOSE_MS + 120);
      }
    } else {
      motion = "closed";
      panel.classList.remove("albie2-open", "albie2-closing");
      root.classList.remove("albie2-is-open");
      setPartsInert(false);
    }
  }
  function launcherPress() {
    if (reducedMotion()) return;
    avatarBtn.classList.remove("albie2-pressed");
    void avatarBtn.offsetWidth;
    avatarBtn.classList.add("albie2-pressed");
    setTimeout(function () { avatarBtn.classList.remove("albie2-pressed"); }, 420);
  }
  // Warm the small side-view sprite before the first opening, without delaying page startup.
  function preloadSideArt() { if (canAnimate()) loadSideArt(); }
  avatarBtn.addEventListener("pointerenter", preloadSideArt, { once: true });
  avatarBtn.addEventListener("focus", preloadSideArt, { once: true });

  avatarBtn.addEventListener("click", function () {
    launcherPress();
    if (isOpen()) closePanel(true);
    else openPanel();
  });

  // Tap during the opening show: jump to the finished chat. The tap must not reach a control
  // that was still hidden, so the click that follows is swallowed.
  function guardNextClick() {
    skipGuard = true;
    clearTimeout(skipGuardTimer);
    skipGuardTimer = setTimeout(function () { skipGuard = false; }, 700);
  }
  panel.addEventListener("pointerdown", function () {
    if (motion === "opening") { settleIntro(); guardNextClick(); }
  }, true);
  // A tap or click anywhere on the dimmed area or overlay outside the panel skips the opening,
  // on every theme. The Skip Animation and Close Albie buttons handle their own presses.
  var outsideSkip = false;
  document.addEventListener("pointerdown", function (e) {
    if (motion !== "opening" || panel.contains(e.target)) return;
    if (e.target === skipBtn || closeIntroBtn.contains(e.target) || e.target === closeIntroBtn) return;
    outsideSkip = true;
    settleIntro();
    guardNextClick();
  }, true);
  document.addEventListener("click", function (e) {
    if (!outsideSkip) return;
    outsideSkip = false;
    if (panel.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  document.addEventListener("pointercancel", function () { outsideSkip = false; }, true);
  panel.addEventListener("pointercancel", function () {
    skipGuard = false;
    clearTimeout(skipGuardTimer);
  }, true);
  function isHeadControl(e) {
    var t = e.target;
    return !!(t && t.closest && t.closest(".albie2-head-btn"));
  }
  panel.addEventListener("click", function (e) {
    // Minimise and close always work, even during the opening show.
    if (isHeadControl(e)) { skipGuard = false; clearTimeout(skipGuardTimer); return; }
    if (skipGuard) {
      skipGuard = false;
      clearTimeout(skipGuardTimer);
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (motion === "opening") { settleIntro(); e.preventDefault(); e.stopPropagation(); }
  }, true);
  panel.addEventListener("keydown", function (e) {
    if (motion === "opening" && (e.key === "Enter" || e.key === " ")) {
      settleIntro();
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  pill.addEventListener("click", function () { launcherPress(); openPanel(); });
  closeBtn.addEventListener("click", function () { closePanel(true); });
  minBtn.addEventListener("click", function () { closePanel(true); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && motion === "opening") {
      e.stopPropagation();
      e.preventDefault();
      skipIntroByChoice();
      return;
    }
    if (e.key === "Escape" && isOpen()) { e.stopPropagation(); closePanel(true); }
  }, true);

  // ---------- Chat ----------
  var history = [];
  var busy = false;

  function scrollDown() { scroller.scrollTop = scroller.scrollHeight; }

  function addUser(text) {
    var m = el("div", "albie2-msg albie2-msg-user", text);
    msgs.appendChild(m);
    scrollDown();
  }
  function addAlbie(text) {
    var row = el("div", "albie2-msg-row");
    var m = el("div", "albie2-msg albie2-msg-albie", text);
    var speak = el("button", "albie2-speak", "Read aloud");
    speak.type = "button";
    speak.setAttribute("aria-pressed", "false");
    speak.addEventListener("click", function () {
      if (speak.getAttribute("aria-pressed") === "true") { stopAudio(); return; }
      speakAloud(text, speak, true);
    });
    m.appendChild(speak);
    row.appendChild(m);
    msgs.appendChild(row);
    scrollDown();
    if (msgs.children.length > 1) {
      var previous = row.previousElementSibling;
      var anchor = previous && previous.classList.contains("albie2-msg-user") ? previous : row;
      var top = anchor.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      if (top < 0) scroller.scrollTop += top - 6;
    }
    return speak;
  }
  function addTyping() {
    var m = el("div", "albie2-msg albie2-msg-albie");
    var t = el("span", "albie2-typing");
    t.appendChild(el("i")); t.appendChild(el("i")); t.appendChild(el("i"));
    m.appendChild(t);
    m.setAttribute("aria-label", "Albie is thinking");
    msgs.appendChild(m);
    scrollDown();
    return m;
  }

  function send(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    if (autoBox.checked) unlockForSpeech(!serverVoiceUsable());
    busy = true;
    sendBtn.disabled = true;
    if (searchInput.value) {
      searchInput.value = "";
      renderResults("");
    }
    addUser(text);
    input.value = "";
    var typing = addTyping();
    fetch(apiBase + "/api/albie/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, history: history.slice(-8), site: isWebsite ? "website" : site })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (res) {
      typing.remove();
      var reply = res.ok && res.j && typeof res.j.reply === "string" && res.j.reply.trim()
        ? res.j.reply.trim()
        : "Oops, my circuits hiccuped for a second. Give me another try in a moment!";
      history.push({ role: "user", content: text });
      history.push({ role: "assistant", content: reply });
      var speak = addAlbie(reply);
      if (res.ok && autoBox.checked) speakAloud(reply, speak);
    }).catch(function () {
      typing.remove();
      addAlbie("Oops, I could not reach my brain just now. Check your connection and try again!");
    }).then(function () {
      busy = false;
      sendBtn.disabled = false;
    });
  }
  foot.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input.value); }
  });

  // ---------- Voice: original Albie voice, fast chunked start, iOS Safari unlock ----------
  var SILENT_WAV_B64 = "UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
  var FIRST_CHUNK_TIMEOUT_MS = 4500;
  var FIRST_CHUNK_HEALTHY_TIMEOUT_MS = 7000;
  var NEXT_CHUNK_TIMEOUT_MS = 6500;
  var STATUS_RETRY_MS = 60000;
  var STATUS_RECHECK_MS = 300000;
  var STATUS_TIMEOUT_MS = 20000;
  var SPEECH_PENDING_RESET_MS = 4000;
  var sharedAudio = null;
  var silentUrl = null;
  var audioUnlocked = false;
  var audioUnlocking = false;
  var currentSpeak = null;
  var currentPlayId = 0;
  var activeUrls = [];
  var activeControllers = [];
  var serverSkipUntil = 0;
  var noticeTimer = null;
  // Server voice status: "unknown" until the status check answers, then "available" or "unavailable".
  var voiceStatus = "unknown";
  var voiceStatusAt = 0;
  var voiceStatusPending = false;
  var voiceStatusRetryTimer = null;
  var speechUnlocked = false;
  var speechPriming = false;

  // Silent clip as a blob: URL, which media-src 'self' blob: allows (a data: URI is blocked by the CSP).
  function getSilentUrl() {
    if (silentUrl) return silentUrl;
    try {
      var bin = window.atob(SILENT_WAV_B64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      silentUrl = URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
    } catch (e) {
      silentUrl = null;
    }
    return silentUrl;
  }

  function ensureAudioElement() {
    if (!sharedAudio) {
      sharedAudio = new Audio();
      sharedAudio.preload = "auto";
      sharedAudio.setAttribute("playsinline", "");
      sharedAudio.setAttribute("webkit-playsinline", "");
    }
    return sharedAudio;
  }

  function isSilentSource(a) {
    if (!silentUrl) return false;
    var cur = a.currentSrc || a.src || "";
    return cur === silentUrl;
  }

  // Call inside a user gesture (tap on Read aloud, submit, ticking Read replies aloud).
  function unlockAudio() {
    var a = ensureAudioElement();
    if (!audioUnlocked && !audioUnlocking) {
      var silent = getSilentUrl();
      if (silent) {
        audioUnlocking = true;
        try {
          a.muted = true;
          a.src = silent;
          var p = a.play();
          if (p && typeof p.then === "function") {
            p.then(function () {
              audioUnlocking = false;
              audioUnlocked = true;
              // Never pause here: the silent clip's play() can settle after real audio has
              // taken over the element, and pausing then would stop Albie mid-sentence.
              if (isSilentSource(a)) a.muted = false;
            }).catch(function () {
              // Let the next gesture try again.
              audioUnlocking = false;
              audioUnlocked = false;
              if (isSilentSource(a)) a.muted = false;
            });
          } else {
            audioUnlocking = false;
            audioUnlocked = true;
            a.muted = false;
          }
        } catch (e) {
          audioUnlocking = false;
          audioUnlocked = false;
          a.muted = false;
        }
      }
    }
  }

  function speechBusy() {
    var s = window.speechSynthesis;
    return !!(s && (s.speaking || s.pending));
  }

  // iOS only allows speechSynthesis.speak() later if speak() was first called inside a gesture.
  // A near-silent utterance inside the gesture unlocks it. getVoices() does not.
  function primeSpeech() {
    var s = window.speechSynthesis;
    if (!s || typeof SpeechSynthesisUtterance === "undefined") return;
    if (speechUnlocked || speechPriming || speechBusy()) return;
    try {
      var u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      primeUtterance = u;
      speechPriming = true;
      u.onstart = function () { speechUnlocked = true; };
      u.onend = function () { speechUnlocked = true; speechPriming = false; if (primeUtterance === u) primeUtterance = null; };
      u.onerror = function () { speechPriming = false; if (primeUtterance === u) primeUtterance = null; };
      s.speak(u);
      setTimeout(function () { speechPriming = false; }, 1500);
    } catch (e) {
      speechPriming = false;
    }
  }
  var primeUtterance = null;

  function unlockForSpeech(willSpeakNow) {
    unlockAudio();
    // When browser speech starts inside this same gesture, that utterance unlocks speech itself.
    if (!willSpeakNow) primeSpeech();
  }

  function serverVoiceUsable() {
    return voiceStatus === "available" && Date.now() >= serverSkipUntil;
  }

  function scheduleStatusRetry(delay) {
    if (voiceStatusRetryTimer) clearTimeout(voiceStatusRetryTimer);
    voiceStatusRetryTimer = setTimeout(function () {
      voiceStatusRetryTimer = null;
      if (isOpen()) checkVoiceStatus(true);
    }, delay);
  }

  // Cheap read-only status check. Spends no credits. Also wakes a sleeping server when
  // Albie is opened from the static website. Never blocks the UI.
  function checkVoiceStatus(force) {
    if (voiceStatusPending) return;
    var age = Date.now() - voiceStatusAt;
    if (!force && voiceStatus !== "unknown" && age < (voiceStatus === "available" ? STATUS_RECHECK_MS : STATUS_RETRY_MS)) return;
    voiceStatusPending = true;
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, STATUS_TIMEOUT_MS) : null;
    var opts = { method: "GET", cache: "no-store" };
    if (ctrl) opts.signal = ctrl.signal;
    fetch(apiBase + "/api/albie/voice", opts).then(function (r) {
      if (r.status === 404 || r.status === 405) return { legacy: true };
      if (!r.ok) return null; // 429 or a server error: keep what we knew and retry later
      return r.json().catch(function () { return null; });
    }).then(function (j) {
      if (timer) clearTimeout(timer);
      voiceStatusPending = false;
      if (j && j.legacy) {
        // Older server without the status route: behave as before and try the server voice.
        voiceStatus = "available";
        voiceStatusAt = Date.now();
        return;
      }
      if (j && typeof j.available === "boolean") {
        voiceStatus = j.available ? "available" : "unavailable";
        voiceStatusAt = Date.now();
        if (j.available) serverSkipUntil = 0;
        if (!j.available) scheduleStatusRetry(STATUS_RETRY_MS);
        return;
      }
      scheduleStatusRetry(STATUS_RETRY_MS);
    }).catch(function () {
      if (timer) clearTimeout(timer);
      voiceStatusPending = false;
      // Network blip: keep the previous answer and retry later.
      scheduleStatusRetry(STATUS_RETRY_MS);
    });
  }

  function markServerUnavailable() {
    voiceStatus = "unavailable";
    voiceStatusAt = Date.now();
    scheduleStatusRetry(STATUS_RETRY_MS);
  }

  function splitAtBoundary(str, limit) {
    if (str.length <= limit) return [str, ""];
    var slice = str.slice(0, limit + 1);
    var minClause = Math.floor(limit * 0.35);
    for (var i = slice.length - 1; i >= minClause; i--) {
      var ch = slice.charAt(i);
      if (ch === "," || ch === ";" || ch === ":") {
        return [str.slice(0, i + 1).trim(), str.slice(i + 1).trim()];
      }
    }
    var space = slice.lastIndexOf(" ");
    if (space >= minClause) return [str.slice(0, space).trim(), str.slice(space + 1).trim()];
    return [str.slice(0, limit).trim(), str.slice(limit).trim()];
  }

  function splitSpeechChunks(raw) {
    var cleaned = String(raw || "").replace(/\s+/g, " ").trim().slice(0, 1200);
    if (!cleaned) return [];
    var firstMax = 160;
    var nextMax = 320;
    var maxChunks = 4;
    if (cleaned.length <= firstMax) return [cleaned];
    var matches = cleaned.match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g) || [cleaned];
    var sentences = [];
    for (var s = 0; s < matches.length; s++) {
      var trimmed = matches[s].trim();
      if (trimmed) sentences.push(trimmed);
    }
    if (!sentences.length) return [cleaned];
    var chunks = [];
    var idx = 0;
    if (sentences[0].length <= firstMax) {
      chunks.push(sentences[0]);
      idx = 1;
    } else {
      var split = splitAtBoundary(sentences[0], firstMax);
      chunks.push(split[0]);
      if (split[1]) sentences[0] = split[1];
      else idx = 1;
    }
    while (idx < sentences.length) {
      if (chunks.length === maxChunks - 1) {
        var rest = sentences.slice(idx).join(" ").trim();
        if (rest) chunks.push(rest);
        break;
      }
      var cur = sentences[idx++];
      while (idx < sentences.length && cur.length + 1 + sentences[idx].length <= nextMax) {
        cur += " " + sentences[idx++];
      }
      chunks.push(cur);
    }
    return chunks;
  }

  function revokeUrls() {
    for (var i = 0; i < activeUrls.length; i++) {
      try { URL.revokeObjectURL(activeUrls[i]); } catch (e) {}
    }
    activeUrls = [];
  }

  function abortRequests() {
    for (var i = 0; i < activeControllers.length; i++) {
      try { activeControllers[i].abort(); } catch (e) {}
    }
    activeControllers = [];
  }

  function setBtnLoading(btn) {
    btn.setAttribute("aria-pressed", "true");
    btn.setAttribute("data-state", "loading");
    btn.textContent = "Getting ready...";
  }

  function setBtnPlaying(btn) {
    btn.setAttribute("aria-pressed", "true");
    btn.setAttribute("data-state", "playing");
    btn.textContent = "Stop";
  }

  function resetSpeak(playId) {
    if (typeof playId === "number" && playId !== currentPlayId) return;
    if (noticeTimer) { clearTimeout(noticeTimer); noticeTimer = null; }
    if (currentSpeak) {
      currentSpeak.setAttribute("aria-pressed", "false");
      currentSpeak.removeAttribute("data-state");
      currentSpeak.textContent = "Read aloud";
    }
    currentSpeak = null;
  }

  function showUnavailable(btn, playId) {
    if (playId !== currentPlayId) return;
    if (noticeTimer) clearTimeout(noticeTimer);
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("data-state", "error");
    btn.textContent = "Voice unavailable";
    noticeTimer = setTimeout(function () {
      if (btn.getAttribute("data-state") === "error") {
        btn.removeAttribute("data-state");
        btn.textContent = "Read aloud";
      }
      if (currentSpeak === btn) currentSpeak = null;
      noticeTimer = null;
    }, 2600);
  }

  function cancelSpeechIfBusy() {
    // cancel() right before speak() while nothing is speaking can drop the next utterance on iOS.
    if (speechBusy()) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function stopAudio() {
    currentPlayId += 1;
    abortRequests();
    if (sharedAudio) {
      try {
        sharedAudio.onplaying = null;
        sharedAudio.onended = null;
        sharedAudio.onerror = null;
        sharedAudio.pause();
      } catch (e) {}
    }
    revokeUrls();
    cancelSpeechIfBusy();
    resetSpeak();
  }

  function browserSpeak(text, btn, playId) {
    if (playId !== currentPlayId) return;
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") { showUnavailable(btn, playId); return; }
    var s = window.speechSynthesis;
    // If only our silent priming utterance is queued, leave it: it ends at once and keeps the iOS unlock.
    var onlyPriming = speechPriming && !s.speaking;
    if (!onlyPriming) cancelSpeechIfBusy();
    var u = new SpeechSynthesisUtterance(text);
    u.rate = 0.98;
    u.pitch = 1.05;
    var voices = [];
    try { voices = s.getVoices() || []; } catch (e) {}
    var pick = voices.filter(function (v) { return /en[-_]GB/i.test(v.lang); })[0] || voices.filter(function (v) { return /^en/i.test(v.lang); })[0];
    if (pick) u.voice = pick;
    var started = false;
    var guard = null;
    var pendingGuard = null;
    function clearGuards() {
      if (guard) { clearTimeout(guard); guard = null; }
      if (pendingGuard) { clearTimeout(pendingGuard); pendingGuard = null; }
    }
    guard = setTimeout(function () {
      guard = null;
      if (playId !== currentPlayId) return;
      if (s.speaking) {
        started = true;
        speechUnlocked = true;
        setBtnPlaying(btn);
      } else if (!started && !s.pending) {
        showUnavailable(btn, playId);
      }
    }, 1500);
    // Still queued but never started: reset instead of leaving the button stuck.
    pendingGuard = setTimeout(function () {
      pendingGuard = null;
      if (playId !== currentPlayId || started) return;
      if (s.speaking) { started = true; setBtnPlaying(btn); return; }
      try { s.cancel(); } catch (e) {}
      showUnavailable(btn, playId);
    }, SPEECH_PENDING_RESET_MS);
    u.onstart = function () {
      if (playId !== currentPlayId) return;
      started = true;
      speechUnlocked = true;
      clearGuards();
      setBtnPlaying(btn);
    };
    u.onend = function () {
      clearGuards();
      resetSpeak(playId);
    };
    u.onerror = function (ev) {
      clearGuards();
      if (playId !== currentPlayId) return;
      var code = ev && ev.error;
      // "interrupted" or "canceled" comes from our own cancel() or a replacement utterance.
      if (code === "interrupted" || code === "canceled") { resetSpeak(playId); return; }
      if (!started) showUnavailable(btn, playId);
      else resetSpeak(playId);
    };
    try {
      s.speak(u);
    } catch (e) {
      clearGuards();
      showUnavailable(btn, playId);
    }
  }

  function fetchVoiceChunk(chunkText, timeoutMs) {
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    if (ctrl) activeControllers.push(ctrl);
    var timedOut = false;
    var timer = ctrl ? setTimeout(function () { timedOut = true; ctrl.abort(); }, timeoutMs) : null;
    return fetch(apiBase + "/api/albie/voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: chunkText }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      var type = r.headers.get("content-type") || "";
      if (!r.ok || type.indexOf("audio") === -1) {
        var statusReason = r.headers.get("x-albie-voice-status") || (r.status === 503 ? "unavailable" : "http_" + r.status);
        var err = new Error(statusReason);
        err.voiceReason = statusReason;
        err.httpStatus = r.status;
        throw err;
      }
      return r.blob();
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      if (timedOut) {
        var tErr = new Error("timeout");
        tErr.voiceReason = "timeout";
        throw tErr;
      }
      throw err;
    });
  }

  function playAudioBlob(blob, btn, playId, onEnded, onError) {
    if (playId !== currentPlayId) return;
    var a = ensureAudioElement();
    var url = URL.createObjectURL(blob);
    activeUrls.push(url);
    var failed = false;
    function fail() {
      // onerror and a rejected play() can both fire for one failure: fall back only once.
      if (failed || playId !== currentPlayId) return;
      failed = true;
      onError();
    }
    function isOurs() {
      var cur = a.currentSrc || a.src || "";
      return cur === url;
    }
    a.onplaying = function () {
      if (playId !== currentPlayId) return;
      setBtnPlaying(btn);
    };
    a.onended = function () {
      if (playId !== currentPlayId || !isOurs()) return;
      onEnded();
    };
    a.onerror = function () {
      if (!isOurs()) return;
      fail();
    };
    a.muted = false;
    a.src = url;
    var p = a.play();
    if (p && typeof p.then === "function") {
      p.then(function () {
        if (playId === currentPlayId) setBtnPlaying(btn);
      }).catch(function (e) {
        // AbortError means this play was replaced by a newer source or a pause, not a failure.
        if (e && e.name === "AbortError") return;
        if (!isOurs()) return;
        fail();
      });
    }
  }

  // Starts playback of text. When called inside a tap and the server voice is not known
  // to be available, browser speech starts synchronously inside that gesture.
  function speakAloud(text, btn, fromTap) {
    stopAudio();
    if (fromTap === true) unlockForSpeech(!serverVoiceUsable());
    var myId = currentPlayId;
    currentSpeak = btn;
    var fullText = String(text || "").replace(/\s+/g, " ").trim().slice(0, 1200);
    if (!fullText) { resetSpeak(myId); return; }

    if (!serverVoiceUsable()) {
      if (voiceStatus !== "available") checkVoiceStatus(false);
      setBtnLoading(btn);
      browserSpeak(fullText, btn, myId);
      return;
    }

    setBtnLoading(btn);
    var chunks = splitSpeechChunks(fullText);
    if (!chunks.length) { resetSpeak(myId); return; }
    // Give a healthy server a little longer for the first chunk, so a slow start does not
    // swap Albie's own voice for the browser voice.
    var firstTimeout = voiceStatus === "available" ? FIRST_CHUNK_HEALTHY_TIMEOUT_MS : FIRST_CHUNK_TIMEOUT_MS;

    var prefetched = {};
    function prefetchIndex(idx) {
      if (idx >= chunks.length || prefetched[idx]) return;
      prefetched[idx] = fetchVoiceChunk(chunks[idx], NEXT_CHUNK_TIMEOUT_MS).catch(function () { return null; });
    }

    function fallbackFrom(idx) {
      if (idx === 0) browserSpeak(fullText, btn, myId);
      else browserSpeak(chunks.slice(idx).join(" "), btn, myId);
    }

    function playFromIndex(idx, blobPromise) {
      blobPromise.then(function (blob) {
        if (myId !== currentPlayId) return;
        if (!blob) { fallbackFrom(idx); return; }
        if (idx + 1 < chunks.length) prefetchIndex(idx + 1);
        playAudioBlob(
          blob,
          btn,
          myId,
          function () {
            if (idx + 1 < chunks.length) {
              var nextPromise = prefetched[idx + 1] || fetchVoiceChunk(chunks[idx + 1], NEXT_CHUNK_TIMEOUT_MS).catch(function () { return null; });
              playFromIndex(idx + 1, nextPromise);
            } else {
              revokeUrls();
              resetSpeak(myId);
            }
          },
          function () { fallbackFrom(idx); }
        );
      });
    }

    fetchVoiceChunk(chunks[0], firstTimeout).then(function (firstBlob) {
      if (myId !== currentPlayId) return;
      playFromIndex(0, Promise.resolve(firstBlob));
    }).catch(function (err) {
      if (myId !== currentPlayId) return;
      var reason = (err && err.voiceReason) || "network";
      var status = err && err.httpStatus;
      if (reason === "quota_exceeded" || reason === "circuit_open" || reason === "not_configured") {
        markServerUnavailable();
      } else if (status === 429 || reason === "http_429") {
        // Rate limited for a moment: use browser speech this time, try the server again next time.
      } else if (reason === "timeout") {
        serverSkipUntil = Date.now() + 15000;
      } else if (reason === "network" || reason === "upstream_error" || reason === "unavailable") {
        // One blip or upstream hiccup: skip the server briefly only.
        serverSkipUntil = Date.now() + 10000;
      } else {
        serverSkipUntil = Date.now() + 10000;
      }
      browserSpeak(fullText, btn, myId);
    });
  }
})();
