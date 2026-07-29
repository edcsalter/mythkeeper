// dice-sound.js — synthesized "dice in a wooden tray" sound for MYTHKEEPER.
// Plain Web Audio (no assets). Exposes window.MKSound:
//   MKSound.unlock()            resume/create the context (call on a gesture)
//   MKSound.clack(vel[,opts])   one wooden knock (physics per-collision hook)
//   MKSound.roll(count[,ms])    a scheduled tumble+settle burst (non-physics)
//   MKSound.setEnabled(bool)    mute/unmute
//   MKSound.enabled             current flag
//
// A knock = a bright noise "tick" through a band-pass, two fast-decaying
// woody resonances (a low "tok"), and — on hard hits — a shell thump, all
// summed, panned a little, warmed by a master low-pass, and placed inside a
// short box reverb so it reads as a wooden tray rather than bare clicks.

(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { window.MKSound = { enabled: false, unlock: function () {}, clack: function () {}, roll: function () {}, setEnabled: function () {} }; return; }

  var ctx = null, master = null, lp = null, verb = null, verbGain = null, noiseBuf = null;
  var enabled = true;
  var lastClack = 0;        // throttle guard (performance.now ms — always advances)

  function build() {
    if (ctx) return;
    ctx = new AC();

    // master chain: sum -> warm low-pass -> output
    master = ctx.createGain();
    master.gain.value = 0.62;
    lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 8200;   // shave brittle highs -> "wood, not glass"
    lp.Q.value = 0.4;
    master.connect(lp);
    lp.connect(ctx.destination);

    // small "wooden box" reverb (short procedural impulse)
    verb = ctx.createConvolver();
    verb.buffer = boxImpulse(0.14, 2.6);
    verbGain = ctx.createGain();
    verbGain.gain.value = 0.16;
    verb.connect(verbGain);
    verbGain.connect(lp);

    // reusable white-noise buffer for the tick transient
    var n = Math.floor(ctx.sampleRate * 0.06);
    noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }

  // short decaying-noise impulse response = a tight wooden-box ambience
  function boxImpulse(seconds, decay) {
    var len = Math.floor(ctx.sampleRate * seconds);
    var buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var data = buf.getChannelData(ch);
      for (var i = 0; i < len; i++) {
        var t = i / len;
        // a couple of early reflections + exponential noise tail
        var early = (i % Math.floor(len / 7) < 3) ? (Math.random() * 2 - 1) * 0.6 : 0;
        data[i] = ((Math.random() * 2 - 1) * 0.7 + early) * Math.pow(1 - t, decay);
      }
    }
    return buf;
  }

  function unlock() {
    build();
    if (ctx.state === "suspended") ctx.resume().catch(function () {});
  }

  // one wooden knock. vel: cannon impact velocity (or a synthetic magnitude).
  function clack(vel, opts) {
    if (!enabled) return;
    build();
    if (ctx.state === "suspended") { ctx.resume().catch(function () {}); }
    var pnow = (typeof performance !== "undefined" ? performance.now() : Date.now());
    if (pnow - lastClack < 14) return;              // throttle dense contact storms
    lastClack = pnow;
    var now = ctx.currentTime;

    var v = typeof vel === "number" ? vel : 6;
    if (v < 0.7) return;                            // ignore micro-jitter contacts
    var amt = Math.min(1, (v - 0.7) / 15);          // 0..1 loudness from impact
    var g = 0.10 + amt * 0.85;
    var t = now + 0.0005;

    var pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) { pan.pan.value = (opts && opts.pan != null) ? opts.pan : (Math.random() * 2 - 1) * 0.5; pan.connect(master); pan.connect(verb); }
    var out = pan || master;
    if (!pan) master.connect(verb);   // (verb already fed via master path fallback)

    // 1) bright "tick" — band-passed noise, very fast decay
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1700 * (0.8 + Math.random() * 0.5);
    bp.Q.value = 1.1;
    var tg = ctx.createGain();
    var tickDur = 0.016 + amt * 0.03;
    tg.gain.setValueAtTime(0.0001, t);
    tg.gain.exponentialRampToValueAtTime(g * 0.9, t + 0.001);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + tickDur);
    src.connect(bp); bp.connect(tg); tg.connect(out);
    src.start(t); src.stop(t + tickDur + 0.02);

    // 2) woody body — two detuned resonances give the hollow "tok"
    var f0 = 250 * (0.82 + Math.random() * 0.4);
    var partials = [[f0, 0.7, 0.13], [f0 * 1.5, 0.35, 0.09]];
    for (var i = 0; i < partials.length; i++) {
      var o = ctx.createOscillator();
      o.type = i === 0 ? "triangle" : "sine";
      o.frequency.value = partials[i][0];
      var og = ctx.createGain();
      var peak = g * partials[i][1];
      var dur = partials[i][2] * (0.7 + amt * 0.8);
      og.gain.setValueAtTime(0.0001, t);
      og.gain.exponentialRampToValueAtTime(peak, t + 0.002);
      og.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(og); og.connect(out);
      o.start(t); o.stop(t + dur + 0.02);
    }

    // 3) shell thump — only on hard impacts, sells the wooden tray body
    if (amt > 0.55) {
      var lo = ctx.createOscillator();
      lo.type = "sine";
      lo.frequency.value = 130 * (0.9 + Math.random() * 0.2);
      var lg = ctx.createGain();
      lg.gain.setValueAtTime(0.0001, t);
      lg.gain.exponentialRampToValueAtTime(g * 0.5, t + 0.004);
      lg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      lo.connect(lg); lg.connect(out);
      lo.start(t); lo.stop(t + 0.14);
    }
  }

  // scheduled tumble+settle for the non-physics ("Fast" / reduced-motion)
  // paths: a dense cluster of knocks that thins and quiets as dice settle.
  function roll(count, ms) {
    if (!enabled) return;
    build();
    if (ctx.state === "suspended") { ctx.resume().catch(function () {}); }
    var c = Math.max(1, count || 1);
    var n = Math.min(30, 7 + c * 3);
    var dur = ms || (820 + c * 90);
    for (var i = 0; i < n; i++) {
      var p = i / n;
      var when = dur * Math.pow(p, 1.55);            // ease-out: dense at the start
      var vel = (13 * (1 - p) + 1.6) * (0.75 + Math.random() * 0.5);
      (function (velv) { setTimeout(function () { clack(velv); }, when); })(vel);
    }
  }

  function setEnabled(b) { enabled = !!b; if (enabled) unlock(); }

  // Sticky-activation unlock: the first pointer/key anywhere primes audio so
  // the very first roll is audible without threading unlock() everywhere.
  function prime() { unlock(); }
  window.addEventListener("pointerdown", prime, { capture: true });
  window.addEventListener("keydown", prime, { capture: true });

  window.MKSound = {
    get enabled() { return enabled; },
    unlock: unlock,
    clack: clack,
    roll: roll,
    setEnabled: setEnabled,
  };
})();
