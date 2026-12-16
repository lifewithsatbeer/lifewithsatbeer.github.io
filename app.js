{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Essay: read more / less
  $$(".more").forEach(more => more.addEventListener("click", () => {
    const art = more.closest("article");
    const open = art.classList.toggle("open");
    more.setAttribute("aria-expanded", open);
    more.textContent = open ? "Show less" : "Read more";
  }));

  // Audiobook: one player, English and Hindi
  const chapters = ["Prologue · The Counter", "Chapter 1 · Two A.M. Is a Time Zone", "Chapter 2 · Honey Makes a Call"];
  const locked = ["Launch Day, Lassi and Lightning", "The Resignation Letter Honey Didn't Write", "The Boy From Dadri", "The Ledger",
    "Voices in a Hundred Accents", "The Digital Twin of Skyline Greens", "The Year Everything Signed Itself", "Kinny Gets a Body",
    "Toronto, Dubai, and a Dhaba in Melbourne", "The Quantum Winter", "Hands That Think", "The Knot, Retied", "Night Shift, Again"];
  const books = {
    en: { title: "English audiobook · The Knot That Moves", dir: "novel/audio-english/" },
    hi: { title: "Hindi audiobook · Woh Gaanth Jo Chalti Hai", dir: "novel/audio-hindi/" }
  };
  const audio = $("#pl-audio"), list = $("#pl-tracks"), msg = $("#pl-msg");
  if (audio) {
    let lang = "en", cur = 0;
    $("#pl-locked").innerHTML = locked.map((t, i) => `<li>Chapter ${i + 3} · ${t}</li>`).join("") + "<li>Epilogue · The Time Capsule</li>";
    const draw = () => {
      $("#pl-title").textContent = books[lang].title;
      list.innerHTML = chapters.map((t, i) =>
        `<li><button type="button" data-i="${i}" aria-current="${i === cur}"><b>${String(i).padStart(2, "0")}</b>${t}</button></li>`).join("");
    };
    const load = (i, play) => {
      cur = i; msg.textContent = "";
      audio.src = books[lang].dir + String(i).padStart(2, "0") + ".mp3";
      draw();
      if (play) audio.play().catch(() => {});
    };
    list.addEventListener("click", e => {
      const b = e.target.closest("button[data-i]");
      if (b) load(+b.dataset.i, true);
    });
    $$(".seg button").forEach(b => b.addEventListener("click", () => {
      lang = b.dataset.lang;
      $$(".seg button").forEach(x => x.setAttribute("aria-selected", x === b));
      load(0, false);
    }));
    audio.addEventListener("error", () => { if (audio.getAttribute("src")) msg.textContent = "This chapter couldn't load in the preview. It plays on the live site."; });
    audio.addEventListener("ended", () => { if (cur < chapters.length - 1) load(cur + 1, true); });
    load(0, false);
  }

  // Video: play muted while on screen
  const vid = $("#trip");
  if (vid && "IntersectionObserver" in window && !calm) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && vid.muted) vid.play().catch(() => {});
      else if (!en.isIntersecting) vid.pause();
    }, { threshold: 0.5 }).observe(vid);
  }

  // Gallery lightbox
  const box = $("#lightbox");
  if (box) {
    const big = $("img", box);
    $$(".gallery button").forEach(b => b.addEventListener("click", () => {
      const im = $("img", b);
      big.src = im.src; big.alt = im.alt;
      box.showModal?.();
    }));
    $(".close", box).addEventListener("click", () => box.close());
    box.addEventListener("click", e => { if (e.target === box) box.close(); });
  }

  // Highlight the section in view
  const links = $$("header nav a");
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(ens => ens.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => a.setAttribute("aria-current", a.hash === "#" + en.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(a => { const s = $(a.hash); if (s) spy.observe(s); });
  }

  // Pointer glow and tilt (only where a page opts in)
  if (!calm && matchMedia("(pointer: fine)").matches) {
    $$("[data-tilt]").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
        el.style.setProperty("--ry", (x * 14).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
    $$("[data-glow]").forEach(el => el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    }));
  }
}
