// data.js의 window.SITE를 읽어 화면의 카드와 목록을 그립니다.
(function () {
  var S = window.SITE;

  // 태그 하나를 만드는 도우미 함수입니다. 예: el("p", "label", "문구")
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  // 링크 버튼을 만듭니다. url이 없으면 누를 수 없는 "준비 중" 표시가 됩니다.
  function button(label, url, ghost) {
    if (!url) return el("span", "btn btn-off", label + " (준비 중)");
    var a = el("a", ghost ? "btn btn-ghost" : "btn", label);
    a.href = url;
    // 외부 사이트는 새 탭에서 엽니다.
    if (url.indexOf("http") === 0) {
      a.target = "_blank";
      a.rel = "noopener";
    }
    return a;
  }

  function image(cls, src, alt) {
    var img = el("img", cls);
    img.src = src;
    img.alt = alt;
    img.loading = "lazy"; // 화면에 보일 때 불러옵니다.
    return img;
  }

  function fill(id, text) {
    document.getElementById(id).textContent = text;
  }

  // 연구 흐름도에 넣는 개념도 세 장을 그립니다. 실제 자료가 아니라 각 연도의 연구 내용을 단순하게 나타낸 그림입니다.
  // 1: 격자 인구 위의 정책관심구역(주황 격자)과 영향권(점선)
  // 2: 중심지(주황 원), 중심지 간 연계(주황 선), 생활권 경계(실선)
  // 3: 분석도구 S-Sim과 계획의 수립·협의·점검 단계
  var COLS = 24, ROWS = 15, CELL = 10, W = COLS * CELL, H = ROWS * CELL;
  var PEAKS = [ // 인구가 모인 곳 (x, y는 0~1 위치, a는 높이, s는 퍼진 정도, r은 중심지 원의 크기)
    { x: 0.3, y: 0.45, a: 1, s: 0.13, r: 8 },
    { x: 0.72, y: 0.32, a: 0.62, s: 0.09, r: 5.5 },
    { x: 0.58, y: 0.78, a: 0.48, s: 0.08, r: 5.5 },
    { x: 0.12, y: 0.82, a: 0.3, s: 0.06, r: 4 }
  ];
  var LINKS = [[0, 1], [0, 2], [0, 3], [1, 2]]; // 서로 연계된 중심지 쌍
  function px(p) { return p.x * (COLS - 1) * CELL + CELL / 2; }
  function py(p) { return p.y * (ROWS - 1) * CELL + CELL / 2; }

  // 격자 인구를 그립니다. stage 1에서는 중심 격자를 정책관심구역으로 칠합니다.
  function gridCells(stage) {
    var seed = 20260; // 매번 같은 그림이 나오도록 고정한 난수 씨앗
    function rand() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
    var h = "";
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var u = c / (COLS - 1), v = r / (ROWS - 1);
        var d = rand() * 0.16;
        PEAKS.forEach(function (p) {
          d += p.a * Math.exp(-((u - p.x) * (u - p.x) + (v - p.y) * (v - p.y)) / (2 * p.s * p.s));
        });
        var pos = 'x="' + (c * CELL + 0.5) + '" y="' + (r * CELL + 0.5) + '" width="' + (CELL - 1) + '" height="' + (CELL - 1) + '"';
        var isZone = stage === 1 && PEAKS.slice(0, 3).some(function (p) {
          return Math.abs(u - p.x) < 0.05 && Math.abs(v - p.y) < 0.08;
        });
        if (isZone) {
          h += "<rect " + pos + ' style="fill:var(--hi)"/>';
          continue;
        }
        // 2번 그림은 경계선이 잘 보이도록 격자를 옅게 칠합니다.
        var pct = Math.round(Math.min(1, d) * (stage === 1 ? 80 : 40));
        if (pct < 8) continue;
        h += "<rect " + pos + ' style="fill:color-mix(in srgb,var(--brand) ' + pct + '%,var(--plane))"/>';
      }
    }
    return h;
  }

  // 1번 그림: 정책관심구역 둘레에 영향권을 점선으로 그립니다.
  function zones() {
    var h = gridCells(1);
    PEAKS.slice(0, 3).forEach(function (p) {
      h += '<circle cx="' + px(p) + '" cy="' + py(p) + '" r="' + (p.s * W * 0.95) +
        '" style="fill:none;stroke:var(--brand);stroke-width:1.4;stroke-dasharray:4 3"/>';
    });
    return h;
  }

  // 2번 그림: 격자마다 가장 가까운 중심지를 찾아, 소속이 바뀌는 자리에 생활권 경계를 긋습니다.
  function catchments() {
    var h = gridCells(2);
    function nearest(c, r) {
      var best = 0, bestD = Infinity;
      PEAKS.forEach(function (p, i) {
        var dx = c * CELL + CELL / 2 - px(p), dy = r * CELL + CELL / 2 - py(p);
        if (dx * dx + dy * dy < bestD) { bestD = dx * dx + dy * dy; best = i; }
      });
      return best;
    }
    var path = "";
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var me = nearest(c, r);
        if (c + 1 < COLS && nearest(c + 1, r) !== me) path += "M" + (c + 1) * CELL + " " + r * CELL + "v" + CELL;
        if (r + 1 < ROWS && nearest(c, r + 1) !== me) path += "M" + c * CELL + " " + (r + 1) * CELL + "h" + CELL;
      }
    }
    h += '<path d="' + path + '" style="fill:none;stroke:var(--brand);stroke-width:1.6;stroke-linecap:square"/>';
    LINKS.forEach(function (l) {
      var a = PEAKS[l[0]], b = PEAKS[l[1]];
      h += '<line x1="' + px(a) + '" y1="' + py(a) + '" x2="' + px(b) + '" y2="' + py(b) + '" style="stroke:var(--hi);stroke-width:2"/>';
    });
    PEAKS.forEach(function (p) {
      h += '<circle cx="' + px(p) + '" cy="' + py(p) + '" r="' + p.r + '" style="fill:var(--hi);stroke:var(--bg);stroke-width:1.5"/>';
    });
    return h;
  }

  // 3번 그림: 가운데 S-Sim과 둘레의 계획 단계 세 개를 그립니다.
  function planCycle() {
    var cx = W / 2, cy = H / 2 + 2, rx = 80, ry = 46;
    var text = 'style="font-size:10px;font-weight:700;text-anchor:middle;dominant-baseline:central;fill:';
    var h = '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry +
      '" style="fill:none;stroke:var(--brand);stroke-width:1.4;stroke-dasharray:4 3"/>';
    var nodes = [["계획 수립", -90], ["계획 협의", 30], ["계획 점검", 150]];
    nodes.forEach(function (n) {
      var x = cx + rx * Math.cos(n[1] * Math.PI / 180), y = cy + ry * Math.sin(n[1] * Math.PI / 180);
      h += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" style="stroke:var(--hi);stroke-width:2"/>';
      h += '<rect x="' + (x - 31) + '" y="' + (y - 12) + '" width="62" height="24" rx="3" style="fill:var(--bg);stroke:var(--brand);stroke-width:1.4"/>';
      h += '<text x="' + x + '" y="' + y + '" ' + text + 'var(--ink)">' + n[0] + "</text>";
    });
    h += '<rect x="' + (cx - 33) + '" y="' + (cy - 15) + '" width="66" height="30" rx="3" style="fill:var(--hi)"/>';
    h += '<text x="' + cx + '" y="' + cy + '" ' + text + '#14283d;font-size:12px">S-Sim</text>';
    return h;
  }

  function diagram(stage, label) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
    svg.innerHTML = stage === 1 ? zones() : stage === 2 ? catchments() : planCycle();
    return svg;
  }

  // 사업 소개 옆의 개념도를 그립니다. 생활권 안의 시·군 세 곳과 거점(주황 원), 콤팩트-네트워크 전략 네 가지를 나타냅니다.
  function conceptFigure() {
    var A = { x: 165, y: 150, r: 90 }, B = { x: 390, y: 150, r: 90 }, C = { x: 278, y: 285, r: 80 };
    var label = 'style="font-size:15px;font-weight:700;text-anchor:middle;fill:var(--ink)"';
    var small = 'style="font-size:13px;text-anchor:middle;fill:var(--sub)"';
    function rad(deg) { return deg * Math.PI / 180; }
    // 중심에서 각도와 거리로 떨어진 점의 좌표를 "x y" 꼴로 돌려줍니다.
    function at(p, deg, dist) { return (p.x + dist * Math.cos(rad(deg))) + " " + (p.y + dist * Math.sin(rad(deg))); }
    function arrow(p, deg, from, to) {
      return '<path d="M' + at(p, deg, from) + "L" + at(p, deg, to) + '" marker-end="url(#arr)" style="stroke:var(--brand);stroke-width:2;fill:none"/>';
    }
    function text(x, y, style, t) { return '<text x="' + x + '" y="' + y + '" ' + style + ">" + t + "</text>"; }

    // 화살촉 모양을 한 번 정해 두고 선 끝에 붙여 씁니다.
    var h = '<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">' +
      '<path d="M0 0L10 5L0 10z" style="fill:var(--brand)"/></marker></defs>';

    // 생활권과 시·군
    h += '<ellipse cx="280" cy="205" rx="268" ry="190" style="fill:var(--plane);stroke:var(--brand);stroke-width:1.5;stroke-dasharray:6 4"/>';
    h += text(280, 40, small, "생활권");
    [A, B, C].forEach(function (p) {
      h += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + p.r + '" style="fill:color-mix(in srgb,var(--brand) 14%,var(--bg));stroke:var(--line)"/>';
      h += text(p.x, p.y - p.r + 20, small, "시·군");
    });

    // 거점 간 네트워크화: 거점끼리 굵은 선으로 잇습니다.
    [[A, B], [A, C], [B, C]].forEach(function (l) {
      h += '<line x1="' + l[0].x + '" y1="' + l[0].y + '" x2="' + l[1].x + '" y2="' + l[1].y + '" style="stroke:var(--hi);stroke-width:4"/>';
    });
    h += text((A.x + B.x) / 2, A.y - 12, label, "거점 간 네트워크화");

    // 거점 영향권 확대: 거점 둘레의 원이 바깥으로 넓어집니다.
    [26, 48].forEach(function (r) {
      h += '<circle cx="' + A.x + '" cy="' + A.y + '" r="' + r + '" style="fill:none;stroke:var(--brand);stroke-width:1.5;stroke-dasharray:4 3"/>';
    });
    [-45, -135, 135].forEach(function (deg) { h += arrow(A, deg, 28, 46); });
    h += text(A.x - 14, A.y + 70, label, "거점 영향권 확대");

    // 거점-주변 네트워크 강화: 거점과 주변 마을을 선으로 잇습니다.
    [-35, -105, 35, 100].forEach(function (deg) {
      h += '<path d="M' + B.x + " " + B.y + "L" + at(B, deg, 46) + '" style="stroke:var(--brand);stroke-width:2"/>';
      var xy = at(B, deg, 46).split(" ");
      h += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="5" style="fill:var(--brand)"/>';
    });
    h += text(B.x + 28, B.y + 72, label, "거점-주변 네트워크 강화");

    // 콤팩트화: 흩어진 인구와 서비스가 거점으로 모입니다.
    [180, 0, 270, 135, 45].forEach(function (deg) {
      var xy = at(C, deg, 50).split(" ");
      h += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="4" style="fill:var(--brand)"/>';
      h += arrow(C, deg, 43, 19);
    });
    h += text(C.x, C.y + 66, label, "콤팩트화");

    // 거점
    [A, B, C].forEach(function (p) {
      h += '<circle cx="' + p.x + '" cy="' + p.y + '" r="11" style="fill:var(--hi);stroke:var(--bg);stroke-width:2"/>';
    });

    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    // 위쪽 여백을 줄여 타원의 위쪽 끝이 옆 단락의 첫 줄 높이에 오게 합니다.
    svg.setAttribute("viewBox", "0 8 560 392");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "콤팩트-네트워크 공간구조의 개념도: 생활권 안의 시·군 세 곳에서 거점으로 인구와 서비스를 모으고, 거점의 영향권을 넓히고, 거점과 거점, 거점과 주변을 잇습니다.");
    svg.innerHTML = h;
    return svg;
  }

  // 첫 화면
  fill("brand", S.shortTitle);
  fill("hero-meta", S.org + " · " + S.period);
  // "분석‧시뮬레이션"이 줄 끝에서 갈라지지 않도록 가운뎃점 앞뒤에 줄 바꿈 금지 문자(U+2060)를 넣습니다.
  fill("hero-title", S.title.replace("‧", "⁠‧⁠"));
  var intro = document.getElementById("intro-text");
  S.intro.forEach(function (p) { intro.appendChild(el("p", "", p)); });
  fill("purpose", S.purpose);
  var concept = document.getElementById("concept");
  concept.insertBefore(conceptFigure(), concept.firstChild);

  // 연차별 연구보고서
  // 카드 맨 위 그림은 data.js에 img가 있으면 그 그림을, 없으면 개념도를 씁니다.
  var years = document.getElementById("year-cards");
  S.years.forEach(function (y, i) {
    var card = el("article", "card year");
    card.appendChild(y.img ? image("", y.img, y.imgAlt) : diagram(i + 1, y.label + " 개념도"));
    card.appendChild(el("span", "label", y.label + " · " + y.year));
    card.appendChild(el("h3", "", y.title));
    card.appendChild(el("p", "q", y.question));
    card.appendChild(el("p", "", y.result));
    // 주요 연구 내용을 번호 목록으로 넣습니다.
    var ol = el("ol", "steps");
    y.steps.forEach(function (s) { ol.appendChild(el("li", "", s)); });
    card.appendChild(ol);
    var btns = el("div", "btns");
    btns.appendChild(button("연구보고서", y.reportUrl));
    btns.appendChild(button("정책브리프", y.briefUrl, true));
    card.appendChild(btns);
    years.appendChild(card);
  });

  // 연차별 사업보고서
  var biz = document.getElementById("biz-cards");
  S.bizReports.forEach(function (b) {
    var card = el("article", "card year");
    card.appendChild(el("span", "label", b.label + " · " + b.year));
    card.appendChild(el("h3", "", b.title));
    card.appendChild(el("p", "", b.result));
    var btns = el("div", "btns");
    btns.appendChild(button("사업보고서", b.url));
    card.appendChild(btns);
    biz.appendChild(card);
  });

  // 분석도구 S-Sim
  fill("tool-title", S.toolTitle);
  fill("tool-desc", S.toolDesc);
  var toolBtns = document.getElementById("tool-btns");
  toolBtns.appendChild(button("GitHub 저장소", S.toolRepoUrl));
  toolBtns.appendChild(button("기능 설명 자료", S.toolDocsUrl, true));
  var points = document.getElementById("tool-points");
  S.toolPoints.forEach(function (t) {
    // "이름: 설명" 형식의 문구를 이름과 설명으로 나눕니다.
    var i = t.indexOf(": ");
    var li = el("li");
    li.appendChild(el("b", "", t.slice(0, i)));
    li.appendChild(el("span", "", t.slice(i + 2)));
    points.appendChild(li);
  });

  // 분석콘텐츠 (웹지도 같은 온라인 콘텐츠)
  var maps = document.getElementById("map-cards");
  S.maps.forEach(function (m) {
    var card = el("article", "card");
    card.appendChild(m.img ? image("thumb", m.img, m.imgAlt) : el("div", "thumb"));
    card.appendChild(el("span", "tag" + (m.status === "공개" ? " tag-on" : ""), m.status));
    card.appendChild(el("h3", "", m.title));
    card.appendChild(el("p", "", m.desc));
    if (m.url) {
      var btns = el("div", "btns");
      btns.appendChild(button("콘텐츠 열기", m.url));
      card.appendChild(btns);
    }
    maps.appendChild(card);
  });

  // 행사 기록
  var events = document.getElementById("event-list");
  S.events.forEach(function (e) {
    var li = el("li");
    li.appendChild(el("span", "date", e.date));
    var body = el("div");
    body.appendChild(el("b", "", e.name));
    body.appendChild(el("p", "", e.desc));
    li.appendChild(body);
    if (e.url) li.appendChild(button("자료 보기", e.url, true));
    events.appendChild(li);
  });

  // 소식
  var news = document.getElementById("news-list");
  S.news.forEach(function (n) {
    var li = el("li");
    li.appendChild(el("span", "date", n.date));
    var body = el("div");
    body.appendChild(el("p", "", n.text));
    if (n.url) body.appendChild(button("자세히 보기", n.url, true));
    li.appendChild(body);
    news.appendChild(li);
  });

  // 하단
  fill("team", S.team);
  fill("citation", S.citation);
  fill("license", S.license);
  fill("contact", S.contact);

  // 인용 문구 복사 버튼
  var copyBtn = document.getElementById("copy-citation");
  copyBtn.addEventListener("click", function () {
    navigator.clipboard.writeText(S.citation).then(
      function () {
        copyBtn.textContent = "복사했습니다";
        setTimeout(function () { copyBtn.textContent = "인용 문구 복사"; }, 1600);
      },
      function () { copyBtn.textContent = "복사하지 못했습니다"; }
    );
  });

  // 스크롤할 때 지금 보고 있는 섹션의 메뉴를 표시합니다.
  // IntersectionObserver는 요소가 화면의 정해진 구역에 들어오고 나가는 때를 알려 주는 브라우저 기능입니다.
  var links = document.querySelectorAll(".site-header nav a");
  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) {
        if (a.getAttribute("href") === "#" + e.target.id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-30% 0px -65% 0px" }); // 화면 위에서 30% 지점을 지나는 섹션을 현재 위치로 봅니다.
  links.forEach(function (a) { watcher.observe(document.querySelector(a.getAttribute("href"))); });
})();
