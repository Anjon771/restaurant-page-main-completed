// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Leaves, vegetables and bread drop in from above, then the dressing, then the whole bowl is tossed
  const all = [...$("mix").children], from = { l: [0, 0.26], c: [0.27, 0.4], t: [0.31, 0.44], k: [0.38, 0.52] }, many = {};
  all.forEach((e) => { const k = e.getAttribute("class"); e.n = many[k] = (many[k] ?? -1) + 1; });
  const oil = $("oil"); oil.style.strokeDasharray = 1;
  function scene(p) {
    const toss = part(p, 0.78, 1), jump = Math.sin(toss * Math.PI);
    all.forEach((e, i) => {
      const [a, b] = from[e.getAttribute("class")], s = a + ((b - a) * e.n) / (many[e.getAttribute("class")] + 1), t = part(p, s, s + 0.06), d = e.dataset, w = 1 + jump * 0.12 * Math.sin(i * 7);
      const an = toss * (1.2 + (i % 3) * 0.5), x = (d.x - 300) * w, y = (d.y - 300) * w;
      e.setAttribute("transform", `translate(${300 + x * Math.cos(an) - y * Math.sin(an)} ${300 + x * Math.sin(an) + y * Math.cos(an) - (1 - t) * 160}) rotate(${+d.r + (1 - t) * 120 + toss * 200}) scale(${(2 - t) * (1 + jump * 0.25)})`); e.style.opacity = Math.min(1, t * 3);
    });
    oil.style.strokeDashoffset = 1 - part(p, 0.54, 0.74); oil.style.opacity = p > 0.54 ? 1 - toss * 1.4 : 0;
  }
  const AT = [0, 0.27, 0.54, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
