(function () {
  var C = window.WEDDING, T = window.T;
  // Defaults, so an older config.js (with your Apps Script URL) keeps working untouched.
  C.ticker = C.ticker || ["Bienvenidos", "Welcome", "Lo que Dios ha unido, que no lo separe el hombre. Mateo 19,6"];
  C.footerText = C.footerText || "conchasolutions.com/ivan-and-maena";
  C.poweredBy = C.poweredBy || "@concha_solutions";
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  var adminKey = params.get("admin"); // ?admin=SECRET enables the H (hide) key

  document.documentElement.lang = window.LANG;
  $("date").textContent = C.date[window.LANG].toUpperCase();
  $("footer").textContent = C.footerText;
  if ($("poweredName")) $("poweredName").textContent = C.poweredBy;
  buildTicker();
  if ($("scan")) $("scan").textContent = T.scan;
  $("emptyText").textContent = T.waiting;

  // Scrolling banner: messages repeat, the track slides left forever.
  function buildTicker() {
    var track = $("track"), msgs = C.ticker || [];
    var one = msgs.map(function (m) { return "<span>" + m + "</span>"; }).join('<i>✦</i>') + "<i>✦</i>";
    var set = one + one + one;
    track.innerHTML = '<div class="set">' + set + '</div><div class="set">' + set + "</div>";
    var w = track.firstChild.getBoundingClientRect().width;
    track.style.animationDuration = Math.max(20, w / 70) + "s"; // ~70 px per second
  }

  var photos = [];          // every photo we know about: {id, t, url?}
  var known = {};           // id -> true
  var fresh = [];           // newly arrived, shown before the normal rotation
  var order = [], pos = 0;  // shuffled rotation for older photos
  var newest = 0;
  var current = null, front = "A";

  function srcFor(p) {
    return p.url || "https://lh3.googleusercontent.com/d/" + p.id + "=w1920";
  }
  function fallbackFor(p) {
    return p.url || "https://drive.google.com/thumbnail?id=" + p.id + "&sz=w1920";
  }

  function load(p) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var triedFallback = false;
      img.onload = function () { resolve(img.src); };
      img.onerror = function () {
        if (!triedFallback) { triedFallback = true; img.src = fallbackFor(p); }
        else reject(new Error("load"));
      };
      img.src = srcFor(p);
    });
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function addPhotos(list, isInitial) {
    var added = 0;
    list.forEach(function (p) {
      if (known[p.id]) return;
      known[p.id] = true;
      photos.push(p);
      if (p.t > newest) newest = p.t;
      if (isInitial) order.push(p); else fresh.push(p);
      added++;
    });
    if (isInitial) shuffle(order);
    return added;
  }

  function pickNext() {
    if (fresh.length) return fresh.shift();
    if (!photos.length) return null;
    if (pos >= order.length) { order = shuffle(photos.slice()); pos = 0; }
    return order[pos++];
  }

  async function advance() {
    var p = pickNext();
    if (!p) return;
    try {
      var src = await load(p);
      show(p, src);
    } catch (e) {
      photos = photos.filter(function (x) { return x !== p; }); // skip broken ones
    }
  }

  function show(p, src) {
    var next = front === "A" ? "B" : "A";
    var el = $(next);
    el.querySelector(".fg").src = src;
    el.querySelector(".bg").style.backgroundImage = "url('" + src + "')";
    el.classList.add("on");
    $(front).classList.remove("on");
    front = next;
    current = p;
    $("empty").classList.add("hidden");
  }

  async function loop() {
    for (;;) {
      var t0 = Date.now();
      await advance();
      var wait = Math.max(500, C.slideSeconds * 1000 - (Date.now() - t0));
      // When new photos are waiting, don't make them wait the full time.
      if (fresh.length > 0) wait = Math.min(wait, 4000);
      await new Promise(function (r) { setTimeout(r, wait); });
    }
  }

  // ---- Data source: Apps Script (real) or generated pictures (demo) ----
  var demoN = 0;
  function demoPhoto() {
    var c = document.createElement("canvas");
    var portrait = Math.random() < 0.4;
    c.width = portrait ? 900 : 1600; c.height = portrait ? 1400 : 1000;
    var g = c.getContext("2d").createLinearGradient(0, 0, c.width, c.height);
    var h = Math.floor(Math.random() * 360);
    g.addColorStop(0, "hsl(" + h + ",45%,62%)"); g.addColorStop(1, "hsl(" + (h + 60) + ",55%,35%)");
    var x = c.getContext("2d");
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "rgba(255,255,255,.9)"; x.font = "bold 120px Georgia"; x.textAlign = "center";
    x.fillText("Demo photo " + (++demoN), c.width / 2, c.height / 2);
    return { id: "demo" + demoN, t: Date.now(), url: c.toDataURL("image/jpeg", 0.8) };
  }

  async function fetchList(since) {
    if (window.IS_DEMO) {
      if (since === 0) return [demoPhoto(), demoPhoto(), demoPhoto()];
      return Math.random() < 0.5 ? [demoPhoto()] : [];
    }
    var res = await fetch(C.scriptUrl + "?action=list&since=" + since);
    var out = await res.json();
    if (!out.ok) throw new Error(out.error);
    return out.files;
  }

  var initialDone = false;
  async function poll() {
    try {
      var files = await fetchList(initialDone ? newest : 0);
      var added = addPhotos(files, !initialDone);
      initialDone = true;
      $("status").classList.add("hidden");
      if (added && !current) advance();
    } catch (e) {
      $("status").textContent = T.offline; // keep looping what we already have
      $("status").classList.remove("hidden");
    }
  }

  // ---- Keyboard: F = fullscreen, H = hide current photo (admin only) ----
  document.addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase();
    if (k === "f") {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    }
    if (k === "h" && adminKey && current && !window.IS_DEMO) hideCurrent();
  });
  document.addEventListener("dblclick", function () {
    document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
  });

  async function hideCurrent() {
    var p = current;
    photos = photos.filter(function (x) { return x !== p; });
    order = order.filter(function (x) { return x !== p; });
    flash("Hiding…");
    try {
      var res = await fetch(C.scriptUrl, { method: "POST", body: JSON.stringify({ action: "hide", id: p.id, key: adminKey }) });
      var out = await res.json();
      flash(out.ok ? "Photo hidden" : "Could not hide: " + out.error);
    } catch (e) { flash("Could not hide (offline)"); }
    advance();
  }
  function flash(msg) {
    var f = $("flash"); f.textContent = msg; f.classList.remove("hidden");
    clearTimeout(flash.t); flash.t = setTimeout(function () { f.classList.add("hidden"); }, 3000);
  }

  // Keep the projector laptop awake.
  async function keepAwake() {
    try { if (navigator.wakeLock) await navigator.wakeLock.request("screen"); } catch (e) {}
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) keepAwake(); });
  keepAwake();

  poll().then(function () { loop(); });
  setInterval(poll, C.pollSeconds * 1000);
})();
