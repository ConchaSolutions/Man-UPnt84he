(function () {
  var C = window.WEDDING, T = window.T;
  var $ = function (id) { return document.getElementById(id); };

  document.documentElement.lang = window.LANG;
  $("names").textContent = C.names;
  $("date").textContent = C.date[window.LANG];
  $("welcome").textContent = T.welcome;
  $("sub").textContent = T.sub;
  $("chooseBtn").textContent = T.choose;
  $("camBtn").textContent = T.camera;
  $("hint").textContent = T.hint;
  $("watch").textContent = T.watch + " →";
  if (window.IS_DEMO) $("hint").textContent += "  (demo mode)";

  // Let keyboard users activate the label-buttons.
  ["chooseBtn", "camBtn"].forEach(function (id) {
    $(id).addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.click(); }
    });
  });

  var queue = [], active = 0, sent = 0, MAX_PARALLEL = 2;

  ["pick", "cam"].forEach(function (id) {
    $(id).addEventListener("change", function (e) {
      Array.prototype.forEach.call(e.target.files, add);
      e.target.value = "";
    });
  });

  function add(file) {
    if (file.type && file.type.indexOf("image/") !== 0) { alert(T.onlyImages); return; }
    var li = document.createElement("li");
    li.className = "item";
    li.innerHTML = '<img alt=""><div class="bar"><i></i></div><div class="state"></div>';
    $("list").prepend(li);
    var job = { file: file, li: li, tries: 0 };
    setState(job, T.uploading, 0.05);
    li.querySelector(".state").addEventListener("click", function () {
      if (li.classList.contains("err")) { li.classList.remove("err"); job.tries = 0; queue.push(job); pump(); }
    });
    queue.push(job);
    pump();
  }

  function setState(job, text, pct, cls) {
    job.li.querySelector(".state").textContent = text;
    job.li.querySelector(".bar i").style.width = Math.round(pct * 100) + "%";
    if (cls) job.li.classList.add(cls);
  }

  function pump() {
    while (active < MAX_PARALLEL && queue.length) {
      var job = queue.shift();
      active++;
      run(job).then(function () { active--; pump(); });
    }
  }

  async function run(job) {
    try {
      var prepared = await prepare(job.file);
      job.li.querySelector("img").src = prepared.thumb;
      setState(job, T.uploading, 0.35);
      await send(prepared.blob, job);
      setState(job, T.done, 1, "ok");
      sent++;
      var th = $("thanks");
      th.textContent = T.thanks + " (" + sent + ")";
      th.classList.remove("hidden");
      $("chooseBtn").textContent = T.more;
    } catch (err) {
      job.tries++;
      if (job.tries < 3) { await sleep(1500 * job.tries); queue.push(job); }
      else setState(job, T.failed, 0, "err");
    }
  }

  // Shrink to maxPixels (long edge) and re-encode as JPEG. EXIF rotation is applied by the browser.
  function prepare(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var s = Math.min(1, C.maxPixels / Math.max(img.naturalWidth, img.naturalHeight));
        var w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
        var c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        var t = document.createElement("canvas");
        var ts = 104 / Math.max(w, h);
        t.width = Math.max(1, Math.round(w * ts)); t.height = Math.max(1, Math.round(h * ts));
        t.getContext("2d").drawImage(c, 0, 0, t.width, t.height);
        c.toBlob(function (blob) {
          URL.revokeObjectURL(url);
          blob ? resolve({ blob: blob, thumb: t.toDataURL("image/jpeg", 0.7) }) : reject(new Error("encode"));
        }, "image/jpeg", C.jpegQuality);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("decode")); };
      img.src = url;
    });
  }

  function toBase64(blob) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result).split(",")[1]); };
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
  }

  async function send(blob, job) {
    if (window.IS_DEMO) { await sleep(700 + Math.random() * 800); return; }
    var data = await toBase64(blob);
    setState(job, T.uploading, 0.6);
    // text/plain keeps this a "simple" request, so Apps Script needs no CORS preflight.
    var res = await fetch(C.scriptUrl, {
      method: "POST",
      body: JSON.stringify({ action: "upload", mime: "image/jpeg", data: data })
    });
    var out = await res.json();
    if (!out.ok) throw new Error(out.error || "upload");
  }

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
})();
