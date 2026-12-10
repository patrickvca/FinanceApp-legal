// Demonstração animada dos recursos: entrada, pausa fora da tela e medidor do mês.
(function () {
  var root = document.querySelector("[data-bento]");
  if (!root) return;

  var needle = root.querySelector("[data-gauge-needle]");
  var segs = root.querySelectorAll("[data-gauge-seg]");
  var out = root.querySelector("[data-gauge-value]");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SEQUENCE = [0.48, 0.72, 0.58, 0.86];
  var shown = 0.12;
  var raf = 0, first = 0, timer = 0, step = 0;

  function tween(target) {
    cancelAnimationFrame(raf);
    var from = shown;
    var start = performance.now();
    function frame(now) {
      var t = still ? 1 : Math.min((now - start) / 1000, 1);
      shown = from + (target - from) * (1 - Math.pow(1 - t, 3));
      out.textContent = Math.round(shown * 100) + "%";
      if (t < 1) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }

  function setGauge(value) {
    needle.style.transform = "rotate(" + (-90 + value * 180) + "deg)";
    for (var i = 0; i < segs.length; i++) segs[i].classList.toggle("lit", value * segs.length > i + 0.15);
    tween(value);
  }

  function start() {
    first = window.setTimeout(function () { setGauge(SEQUENCE[step]); }, 350);
    if (still) return;
    timer = window.setInterval(function () {
      step = (step + 1) % SEQUENCE.length;
      setGauge(SEQUENCE[step]);
    }, 2700);
  }

  function stop() {
    window.clearTimeout(first);
    window.clearInterval(timer);
  }

  setGauge(shown);

  if (!("IntersectionObserver" in window)) {
    root.setAttribute("data-seen", "true");
    root.setAttribute("data-inview", "true");
    start();
    return;
  }

  var visible = false;
  new IntersectionObserver(function (entries) {
    var on = entries[0].isIntersecting;
    if (on === visible) return;
    visible = on;
    root.setAttribute("data-inview", String(on));
    if (on) { root.setAttribute("data-seen", "true"); start(); } else stop();
  }, { threshold: 0.12 }).observe(root);
})();
