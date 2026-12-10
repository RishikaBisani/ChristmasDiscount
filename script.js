/* ---------- EDIT HERE ---------- */
/* Placeholder offers. weight = how likely each is to be drawn (bigger = more common). */
var OFFERS = [
  { title: "Items @999/-",     detail: "Selected Items at 999 MRP.",          weight: 30 },
  { title: "20% OFF",     detail: "Our biggest offer. 20% off on selected goods.",        weight: 22 },
  { title: "Winter Sales", detail: "10% off upto Rs.150 on selected winter items.",      weight: 18 },
  { title: "BUY 5 take 7",   detail: "Purchase 5 items and get 2 items free.",             weight: 16 },
  { title: "MYSTERY GIFT",detail: "A surprise gift with any purchase.",                weight: 10 },
  { title: "BUY 3 take 4",     detail: "Buy 3 items and get 1 free of MRP upto 999 ",     weight: 4  }
];
var VALID_TILL = "31 Dec 2026";
var WA_NUMBER  = "919009644310";/*() code + number, digits only */
/* ------------------------------- */

var GIFTS = [
  { name: "Cocoa",      wrap: "#c8283d", ribbon: "#ffe9a8" },
  { name: "Candy Cane", wrap: "#ffc9d2", ribbon: "#c8283d" },
  { name: "Jingle",     wrap: "#1f8a64", ribbon: "#f4c35a" },
  { name: "Mistletoe",  wrap: "#f4c35a", ribbon: "#0e3b2e" },
  { name: "Snowflake",  wrap: "#8cc9e8", ribbon: "#ffffff" },
  { name: "Star",       wrap: "#7a3a86", ribbon: "#ffd9de" }
];
var KEY = "santa-offer-v1";
var mem = null;

function load() {
  try { var s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {}
  return mem;
}
function save(v) {
  mem = v;
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
}
function randInt(n) {
  try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); }
}
function pickOffer() {
  var total = OFFERS.reduce(function (s, o) { return s + o.weight; }, 0);
  var r = randInt(1000000) / 1000000 * total;
  for (var i = 0; i < OFFERS.length; i++) { r -= OFFERS[i].weight; if (r < 0) return i; }
  return OFFERS.length - 1;
}
function makeCode() {
  var chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", s = "";
  for (var i = 0; i < 5; i++) s += chars[randInt(chars.length)];
  return "XMAS-" + s;
}
function fmt(iso) {
  var d = new Date(iso);
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

var state = load();
var board = document.getElementById("board");
var overlay = document.getElementById("overlay");
var again = document.getElementById("again");
document.querySelectorAll("[data-valid]").forEach(function (n) { n.textContent = VALID_TILL; });

/* gifts */
board.innerHTML = GIFTS.map(function (g, i) {
  return '<button class="gift" type="button" data-i="' + i + '" style="--wrap:' + g.wrap + ';--ribbon:' + g.ribbon + '" aria-label="Open the ' + g.name + ' gift">' +
    '<span class="present"><span class="base"></span><span class="lidwrap"><span class="lid"></span><i class="bow"><b></b></i></span></span>' +
    '<span class="name">' + g.name + '</span><span class="hint">Tap to open</span></button>';
}).join("");
var giftEls = Array.prototype.slice.call(board.querySelectorAll(".gift"));

function paint() {
  if (!state) return;
  board.classList.add("locked");
  again.hidden = false;
  giftEls.forEach(function (el, i) {
    el.disabled = true;
    var hint = el.querySelector(".hint");
    if (i === state.gift) { el.classList.add("mine", "open"); hint.textContent = "Your gift"; }
    else { hint.textContent = "Closed"; }
  });
}

function closeOverlay() { overlay.hidden = true; overlay.innerHTML = ""; document.body.style.overflow = ""; }
function openOverlay(html) { overlay.innerHTML = html; overlay.hidden = false; document.body.style.overflow = "hidden"; }

function confirmOpen(i) {
  var g = GIFTS[i];
  openOverlay('<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="cT">' +
    '<h2 id="cT">Open the ' + esc(g.name) + ' gift?</h2>' +
    '<p>You only get one pick. Once it is open, it cannot be changed.</p>' +
    '<div class="row"><button class="btn" id="yes" type="button">Open it</button><button class="btn ghost" id="no" type="button">Go back</button></div></div>');
  document.getElementById("yes").focus();
  document.getElementById("no").onclick = closeOverlay;
  document.getElementById("yes").onclick = function () {
    if (state) { closeOverlay(); return; }
    state = { gift: i, offer: pickOffer(), code: makeCode(), at: new Date().toISOString() };
    save(state);
    closeOverlay();
    giftEls[i].classList.add("open");
    paint();
    setTimeout(showTicket, 900);
  };
}

function showTicket() {
  if (!state) return;
  var o = OFFERS[state.offer], g = GIFTS[state.gift];
  var msg = "Hi! I opened a Christmas gift. My code is " + state.code + " (" + o.title + ").";
  var wa = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  openOverlay('<div class="ticket-stack" role="dialog" aria-modal="true" aria-label="Your offer ticket">' +
    '<div class="ticket">' +
      '<div class="t-top"><div class="t-kicker">Santa\'s gift ticket</div>' +
        '<div class="t-offer">' + esc(o.title) + '</div>' +
        '<p class="t-detail">' + esc(o.detail) + '</p>' +
        '<span class="t-gift">★ From the ' + esc(g.name) + ' gift</span></div>' +
      '<div class="t-bot"><dl class="t-meta">' +
        '<div class="full"><dt>Your code</dt><dd class="code">' + esc(state.code) + '</dd></div>' +
        '<div><dt>Opened on</dt><dd>' + esc(fmt(state.at)) + '</dd></div>' +
        '<div><dt>Valid till</dt><dd>' + esc(VALID_TILL) + '</dd></div></dl>' +
        '<p class="t-note">Screenshot this whole ticket and send it to us on WhatsApp.</p></div>' +
    '</div>' +
    '<div class="ticket-actions"><a class="btn wa" href="' + wa + '" target="_blank" rel="noopener">Send on WhatsApp</a>' +
    '<button class="btn ghost" id="closeT" type="button">Close</button></div></div>');
  document.getElementById("closeT").onclick = closeOverlay;
}

giftEls.forEach(function (el) {
  el.addEventListener("click", function () { if (!state) confirmOpen(+el.dataset.i); });
});
document.getElementById("showTicket").onclick = showTicket;
document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !overlay.hidden) closeOverlay(); });
overlay.addEventListener("click", function (e) { if (e.target === overlay) closeOverlay(); });
paint();

/* fairy lights */
(function () {
  var box = document.getElementById("lights"), cols = ["#c8283d", "#f4c35a", "#3fbf8a", "#ff8fa3", "#7cc6ee"];
  var n = Math.ceil(window.innerWidth / 46) + 1, h = "";
  for (var i = 0; i < n; i++) h += '<i style="left:' + (i * 46 + 10) + 'px;--c:' + cols[i % cols.length] + ';--d:' + ((i % 5) * .4) + 's"></i>';
  box.innerHTML = h;
})();

/* snow */
(function () {
  var c = document.getElementById("snow"), x = c.getContext("2d");
  if (!x || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), flakes = [];
  function size() { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener("resize", size);
  for (var i = 0; i < 70; i++) flakes.push({ x: Math.random() * 1000, y: Math.random() * 1000, r: 1 + Math.random() * 3, s: .3 + Math.random() * .9, p: Math.random() * 6 });
  (function tick() {
    x.clearRect(0, 0, W, H); x.fillStyle = "rgba(255,255,255,.85)";
    flakes.forEach(function (f) {
      f.y += f.s; f.p += .01; f.x += Math.sin(f.p) * .4;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      var px = (f.x % W + W) % W;
      x.beginPath(); x.arc(px, f.y, f.r, 0, 6.283); x.fill();
    });
    requestAnimationFrame(tick);
  })();
})();
