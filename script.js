/* ============================================================
   Bryan Yuan — personal site interactions
   terminal dialog · typewriter · bubbles · reveal · nav
   ============================================================ */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- navbar ---------------- */
  var navbar = document.getElementById("navbar");
  var navToggle = document.getElementById("nav-toggle");
  var navLinks = document.getElementById("nav-links");
  var lastY = 0;

  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    navbar.classList.toggle("scrolled", y > 10);
    if (y > 320 && y > lastY && !navLinks.classList.contains("open")) {
      navbar.classList.add("hidden");
    } else {
      navbar.classList.remove("hidden");
    }
    lastY = y;
  }, { passive: true });

  function closeMenu() {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "打开菜单");
  }
  navToggle.addEventListener("click", function () {
    var open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.tagName === "A") closeMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && navLinks.classList.contains("open")) {
      closeMenu();
      navToggle.focus();
    }
  });
  document.addEventListener("click", function (e) {
    if (navLinks.classList.contains("open") &&
        !navLinks.contains(e.target) && !navToggle.contains(e.target)) {
      closeMenu();
    }
  });

  /* ---------------- reveal on scroll ---------------- */
  var reveals = document.querySelectorAll(".reveal");
  reveals.forEach(function (el) {
    var i = parseInt(el.getAttribute("data-i") || "0", 10);
    el.style.setProperty("--rd", i);
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        io.unobserve(en.target);
        maybeBootTerminal(en.target);
        armSkillBars(en.target);
        armGoal(en.target);
      }
    });
  }, { threshold: 0.15 });
  reveals.forEach(function (el) { io.observe(el); });

  /* ---------------- skill bars & goal counter ---------------- */
  function armSkillBars(el) {
    if (!el.querySelector) return;
    var bars = el.classList.contains("skill-col") ? el : null;
    if (bars) bars.querySelectorAll(".skill-bar").forEach(function (b) { b.classList.add("go"); });
  }
  function armGoal(el) {
    var fill = el.querySelector ? el.querySelector("#goal-fill") : null;
    if (!fill) return;
    var pctEl = document.getElementById("goal-pct");
    var target = 30; // 《校园恋爱故事》制作进度 / production progress
    fill.style.width = target + "%";
    if (prefersReduced) { pctEl.textContent = target; return; }
    var t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / 1500, 1);
      pctEl.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- ambient bubbles ---------------- */
  var canvas = document.getElementById("bubbles");
  if (canvas && !prefersReduced) {
    var ctx = canvas.getContext("2d");
    var W, H, bubbles = [];

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    for (var i = 0; i < 26; i++) {
      bubbles.push({
        x: Math.random(), y: Math.random(),
        r: 2 + Math.random() * 9,
        s: 0.12 + Math.random() * 0.35,
        drift: (Math.random() - 0.5) * 0.15,
        o: 0.05 + Math.random() * 0.12,
        hue: Math.random() < 0.7 ? "21,112,239" : "120,190,150"
      });
    }

    var running = true;
    var bio = new IntersectionObserver(function (entries) {
      running = entries[0].isIntersecting;
    }, { threshold: 0 });
    bio.observe(document.body);

    (function tick() {
      requestAnimationFrame(tick);
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      bubbles.forEach(function (b) {
        b.y -= b.s / H * 1.6;
        b.x += b.drift / W * 1.6;
        if (b.y < -0.05) { b.y = 1.05; b.x = Math.random(); }
        if (b.x < -0.05) b.x = 1.05;
        if (b.x > 1.05) b.x = -0.05;
        ctx.beginPath();
        ctx.arc(b.x * W, b.y * H, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + b.hue + "," + b.o + ")";
        ctx.fill();
      });
    })();
  }

  /* ============================================================
     TERMINAL — the interactive dialog
     ============================================================ */
  var termBody = document.getElementById("terminal-body");
  var termInput = document.getElementById("terminal-input");
  var termWindow = document.getElementById("terminal-window");
  var chips = document.getElementById("terminal-chips");
  var booted = false;
  var lang = "zh";

  function esc(s) {
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function scrollTerm() {
    termBody.scrollTop = termBody.scrollHeight;
  }

  /* print a line instantly; text may contain simple <span> markup */
  function printLine(html, cls) {
    var p = document.createElement("p");
    p.className = "term-line" + (cls ? " " + cls : "");
    p.innerHTML = html;
    termBody.appendChild(p);
    scrollTerm();
    return p;
  }

  /* typewriter: character-by-character with randomized delays */
  function typeLine(text, cls, done) {
    if (prefersReduced) {
      printLine(esc(text), cls);
      if (done) done();
      return;
    }
    var p = document.createElement("p");
    p.className = "term-line" + (cls ? " " + cls : "");
    termBody.appendChild(p);
    var caret = document.createElement("span");
    caret.className = "term-caret";
    p.appendChild(caret);

    var i = 0;
    (function step() {
      if (i < text.length) {
        var ch = text[i];
        caret.insertAdjacentText("beforebegin", ch);
        i++;
        scrollTerm();
        var delay = 8 + Math.random() * 26; // 8–34ms, randomized per char
        if (ch === "，" || ch === "。" || ch === "—") delay += 90;
        setTimeout(step, delay);
      } else {
        caret.remove();
        if (done) done();
      }
    })();
  }

  function typeLines(lines, cls, idx, done) {
    idx = idx || 0;
    if (idx >= lines.length) { if (done) done(); return; }
    typeLine(lines[idx], cls, function () {
      typeLines(lines, cls, idx + 1, done);
    });
  }

  var BOOT_LINES = [
    { t: "[ok] 连接成功 — connection established", c: "t-ok" },
    { t: "[ok] 加载档案 loading profile ... done", c: "t-dim" },
    { t: "[tip] 输入 help 查看命令 · type 'help' to begin", c: "t-hl" },
    { t: "[tip] 也可以直接跟我打招呼 — or just say hi :)", c: "t-dim" }
  ];

  function bootTerminal() {
    if (booted) return;
    booted = true;
    var i = 0;
    (function next() {
      if (i >= BOOT_LINES.length) return;
      var L = BOOT_LINES[i++];
      typeLine(L.t, L.c, function () { setTimeout(next, 160); });
    })();
  }

  function maybeBootTerminal(el) {
    if (termWindow && termWindow.contains(el) && !booted) bootTerminal();
  }
  /* fallback: if terminal scrolled into view but no .reveal inside fired */
  var termIO = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) bootTerminal();
  }, { threshold: 0.25 });
  if (termWindow) termIO.observe(termWindow);

  /* -------- responses -------- */
  function L(zh, en) { return lang === "zh" ? zh : en; }

  var RESPONSES = {
    help: function () {
      return [
        L("可用命令 · available commands:", "available commands · 可用命令:"),
        "  about      " + L("关于我", "about me"),
        "  skills     " + L("技能清单", "skills list"),
        "  projects   " + L("项目作品", "projects"),
        "  contact    " + L("联系方式", "contact info"),
        "  journey    " + L("我的经历", "my journey"),
        "  whoami     " + L("你是谁？", "who are you?"),
        "  lang zh|en " + L("切换语言", "switch language"),
        "  ls / cat   " + L("翻翻文件", "browse files"),
        "  date · echo · clear",
        L("小提示: 直接输入「你好」或「hi」也能聊哦", "tip: you can also just say hi")
      ];
    },
    about: function () {
      return lang === "zh" ? [
        "你好，我是 Bryan Yuan —— 在香港上学的一名学生。",
        "白天上课，课余时间拍照、剪片、调色、做 3D 建模，偶尔写点代码。",
        "2025 年拿过 RoboMaster 全港冠军，数智竞技格斗机器人赛全港冠亚军。",
        "现在正在拍一部《校园恋爱故事》，进度 30%，敬请期待。"
      ] : [
        "Hi, I'm Bryan Yuan — a student based in Hong Kong.",
        "By day I study; after class I shoot, edit, color-grade, model in 3D, and code a little.",
        "2025 RoboMaster Hong Kong Champion; champion & runner-up in combat robotics.",
        "Now filming a campus love story — 30% done, stay tuned."
      ];
    },
    skills: function () {
      return [
        L("▸ 影像 filmmaking", "▸ filmmaking 影像") + ":  拍摄 1000% · 调色 10000% · 剪辑 60% · 无人机 0%",
        L("▸ 建模设计 3d & design", "▸ 3d & design 建模设计") + ":  3D 建模 70% · Photoshop 80%",
        L("▸ 编程 coding", "▸ coding 编程") + ":  每天都在写 / every single day",
        L("▸ 工具 tools", "▸ tools 工具") + ":  Blender · PR · 达芬奇 · LR · PS · Maya · Shapr3D",
        L("▸ ai 搭档 ai co-pilots", "▸ ai co-pilots ai 搭档") + ":  Kimi · Codex · Gemini · Kling Omni"
      ];
    },
    projects: function () {
      return [
        L("01. 《校园恋爱故事》campus love story — 制作中 30%", "01. \"campus love story\" — in production, 30% done"),
        "    → 完成后会在这里发布 / will premiere right here",
        L("02. 摄影与 3D 作品 → instagram.com/bryanyuan", "02. photo & 3d works → instagram.com/bryanyuan")
      ];
    },
    contact: function () {
      return [
        L("▸ GitHub    : @bryanyuanziyao-design", "▸ GitHub    : @bryanyuanziyao-design"),
        L("▸ Instagram : @bryanyuan", "▸ Instagram : @bryanyuan"),
        L("▸ Email     : 与 GitHub 同款（见 GitHub 主页）/ same as GitHub", "▸ Email     : same handle as GitHub — see my profile")
      ];
    },
    journey: function () {
      return lang === "zh" ? [
        "2025 — RoboMaster 2025 全港冠军",
        "2025–26 — 数智竞技格斗机器人 全港冠军 & 亚军",
        "NOW — 《校园恋爱故事》拍摄制作中 (30%)"
      ] : [
        "2025 — RoboMaster 2025 Hong Kong Champion",
        "2025–26 — combat robotics: HK Champion & 1st Runner-up",
        "NOW — filming \"campus love story\" (30%)"
      ];
    },
    whoami: function () {
      return lang === "zh" ? [
        "visitor — 一位正在逛我主页的有趣人类。",
        "说真的，很高兴你在这里 :)"
      ] : [
        "visitor — a curious human browsing my site.",
        "genuinely glad you're here :)"
      ];
    }
  };

  var CHAT = [
    { k: ["你好", "您好", "哈喽", "嗨", "hi", "hello", "hey", "halo"], zh: ["你好呀！欢迎来到我的小站。", "想聊点什么？输入 help 可以看到我会的所有指令~"], en: ["hey there! welcome to my little corner of the web.", "want to chat? type help to see what I can do~"] },
    { k: ["你是谁", "who are you", "名字", "your name", "叫什么"], zh: ["我是 Bryan 主页里的常驻小终端，负责陪访客聊天。", "至于 Bryan 本人 —— 往上滚一点点就有他的介绍啦。"], en: ["I'm the little terminal living on Bryan's site.", "as for Bryan himself — scroll up a touch and you'll meet him."] },
    { k: ["谢谢", "thanks", "thank you", "thx"], zh: ["不客气！能帮上忙我就很开心。"], en: ["you're welcome! always happy to help."] },
    { k: ["再见", "拜拜", "bye", "goodbye", "see you"], zh: ["下次见！记得常回来玩~"], en: ["see you around! come back anytime~"] },
    { k: ["棒", "厉害", "cool", "awesome", "nice", "喜欢"], zh: ["嘿嘿，谢谢夸奖！这页网站也凝聚了我的心血（和一点点 AI 的魔法）。"], en: ["hehe, thanks! this page is a little labor of love (with a sprinkle of AI magic)."] },
    { k: ["在吗", "在么", "在?", "there?", "u there"], zh: ["在的在的，我一直住在这台服务器里，24/7 不下班。"], en: ["always here — I literally live on this server, 24/7, no holidays."] }
  ];

  function findChat(cmd) {
    var c = cmd.toLowerCase();
    for (var i = 0; i < CHAT.length; i++) {
      for (var j = 0; j < CHAT[i].k.length; j++) {
        if (c === CHAT[i].k[j] || (c.length > 2 && c.indexOf(CHAT[i].k[j]) !== -1)) {
          return CHAT[i][lang];
        }
      }
    }
    return null;
  }

  var FILES = {
    "about.me": function () { return RESPONSES.about(); },
    "skills.txt": function () { return RESPONSES.skills(); },
    "secret.txt": function () {
      return lang === "zh"
        ? ["被你发现了……好吧，秘密就是:", "Bryan 正在偷偷变强，下次你来时他会更厉害。"]
        : ["alright, you found it... the secret is:", "Bryan has been quietly leveling up. he'll be stronger next time you visit."];
    }
  };

  function runCommand(raw) {
    var cmd = raw.trim();
    printLine('<span class="t-prompt">' + esc(promptText()) + "</span> " + '<span class="t-cmd">' + esc(cmd) + "</span>");
    if (!cmd) return;

    var low = cmd.toLowerCase();
    var head = low.split(/\s+/)[0];

    /* --- lang --- */
    if (head === "lang" || head === "language" || low === "语言") {
      var arg = low.split(/\s+/)[1];
      if (arg === "zh" || arg === "cn" || arg === "中文" || arg === "chinese") {
        lang = "zh";
        typeLines(["已切换至中文模式。/ switched to Chinese."], null, 0);
      } else if (arg === "en" || arg === "english" || arg === "英文") {
        lang = "en";
        typeLines(["switched to English. / 已切换至英文模式。"], null, 0);
      } else {
        typeLines([L("当前语言 current language: " + (lang === "zh" ? "中文 zh" : "English en"),
                     "current language: " + (lang === "zh" ? "中文 zh" : "English en") + " — 用 lang zh / lang en 切换"),
                   L("用法: lang zh 或 lang en", "usage: lang zh | lang en")], null, 0);
      }
      return;
    }

    /* --- clear --- */
    if (low === "clear" || low === "cls" || low === "清屏") {
      termBody.innerHTML = "";
      return;
    }

    /* --- date --- */
    if (head === "date" || head === "时间" || head === "日期") {
      typeLines([new Date().toString()], "t-dim", 0);
      return;
    }

    /* --- echo --- */
    if (head === "echo") {
      var rest = cmd.slice(4).trim();
      if (rest) typeLines([rest], null, 0);
      return;
    }

    /* --- sudo easter egg --- */
    if (head === "sudo") {
      typeLines(lang === "zh"
        ? ["权限不足……才怪。这里人人都是访客 :)", "（而且我也没有 root 可以给你）"]
        : ["permission denied... just kidding. everyone's a visitor here :)", "(also I don't even have root to give you)"], "t-warn", 0);
      return;
    }

    /* --- motto easter egg: 你每天都會忘記成千上萬件事 --- */
    if (low.indexOf("每天都會忘記") !== -1 || low.indexOf("每天都忘记") !== -1 ||
        low.indexOf("成千上萬") !== -1 || low.indexOf("成千上万") !== -1 ||
        low === "motto" || low === "座右銘" || low === "座右铭") {
      typeLines(lang === "zh" ? [
        "「你每天都會忘記成千上萬件事，何不讓這件事也成為其中之一？」",
        "—— 你亲自设定的彩蛋 / your own easter egg"
      ] : [
        "\"You forget a thousand things every day. How 'bout you make sure this is one of them?\"",
        "— your own easter egg / 你亲自设定的彩蛋"
      ], "t-hl", 0);
      return;
    }

    /* --- ls --- */
    if (head === "ls" || low === "list") {
      typeLines(["about.me   skills.txt   projects/   secret.txt"], "t-hl", 0);
      return;
    }

    /* --- cat --- */
    if (head === "cat" || head === "查看" || head === "打开") {
      var fname = low.split(/\s+/).slice(1).join(" ");
      if (FILES[fname]) {
        typeLines(FILES[fname](), null, 0);
      } else {
        typeLines(lang === "zh"
          ? ["cat: " + (fname || "?") + ": 没有这个文件 — 试试 ls 看看有什么"]
          : ["cat: " + (fname || "?") + ": no such file — try ls first"], "t-warn", 0);
      }
      return;
    }

    /* --- standard responses --- */
    if (RESPONSES[head]) {
      typeLines(RESPONSES[head](), null, 0);
      return;
    }

    /* --- small talk --- */
    var chatHit = findChat(cmd);
    if (chatHit) {
      typeLines(chatHit, null, 0);
      return;
    }

    /* --- unknown --- */
    typeLines(lang === "zh" ? [
      "唔……我还不会回应「" + cmd + "」。",
      "输入 help 看看我会什么，或者直接跟我打招呼也行~"
    ] : [
      "hmm... I don't know how to respond to \"" + cmd + "\" yet.",
      "type help to see what I can do, or just say hi~"
    ], "t-warn", 0);
  }

  function promptText() {
    return lang === "zh" ? "visitor@bryan-yuan:~$" : "visitor@bryan-yuan:~$";
  }

  termInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      var v = termInput.value;
      termInput.value = "";
      runCommand(v);
    }
  });

  chips.addEventListener("click", function (e) {
    var btn = e.target.closest(".chip");
    if (!btn) return;
    runCommand(btn.getAttribute("data-cmd"));
    termInput.focus();
  });

  termWindow.addEventListener("click", function (e) {
    if (!window.getSelection().toString() && e.target.tagName !== "INPUT") {
      termInput.focus();
    }
  });

  /* focus terminal input when console section is targeted */
  document.querySelector('a[href="#console"]').addEventListener("click", function () {
    setTimeout(function () { termInput.focus(); }, 700);
  });

})();
