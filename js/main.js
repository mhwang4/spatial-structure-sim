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

  // 연구보고서 카드에 넣는 개념도 세 장을 그립니다. 실제 자료가 아니라 각 연도의 연구 내용을 단순하게 나타낸 그림입니다.
  // 1: 격자 인구 위의 정책관심구역(주황 격자)과 영향권(점선)
  // 2: 격자를 묶어 만든 기초생활권(가는 선)과 지역생활권(굵은 선과 면 색), 생활중심지(작은 원)와 지역중심지(주황 원)
  // 3: 1·2차년도 모형을 묶은 S-Sim과, S-Sim을 쓰는 계획의 수립·협의·점검 단계
  var COLS = 24, ROWS = 15, CELL = 10, W = COLS * CELL, H = ROWS * CELL;
  var PEAKS = [ // 인구가 모인 곳 (x, y는 0~1 위치, a는 높이, s는 퍼진 정도)
    { x: 0.3, y: 0.45, a: 1, s: 0.13 },
    { x: 0.72, y: 0.32, a: 0.62, s: 0.09 },
    { x: 0.58, y: 0.78, a: 0.48, s: 0.08 },
    { x: 0.12, y: 0.82, a: 0.3, s: 0.06 }
  ];
  function px(p) { return p.x * (COLS - 1) * CELL + CELL / 2; }
  function py(p) { return p.y * (ROWS - 1) * CELL + CELL / 2; }

  // 1번 그림: 격자 인구를 그리고, 중심 격자를 정책관심구역으로 칠한 뒤 둘레에 영향권을 점선으로 그립니다.
  function zones() {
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
        var isZone = PEAKS.slice(0, 3).some(function (p) {
          return Math.abs(u - p.x) < 0.05 && Math.abs(v - p.y) < 0.08;
        });
        if (isZone) {
          h += "<rect " + pos + ' style="fill:var(--hi)"/>';
          continue;
        }
        var pct = Math.round(Math.min(1, d) * 80);
        if (pct < 8) continue;
        h += "<rect " + pos + ' style="fill:color-mix(in srgb,var(--brand) ' + pct + '%,var(--plane))"/>';
      }
    }
    PEAKS.slice(0, 3).forEach(function (p) {
      h += '<circle cx="' + px(p) + '" cy="' + py(p) + '" r="' + (p.s * W * 0.95) +
        '" style="fill:none;stroke:var(--brand);stroke-width:1.4;stroke-dasharray:4 3"/>';
    });
    return h;
  }

  // 2번 그림: 중심지 둘레의 격자를 가장 가까운 중심지의 기초생활권으로 묶고, 기초생활권을 다시 지역생활권으로 묶습니다.
  // 생활권이 그림 테두리에서 잘리지 않도록, 중심지에서 r보다 먼 격자는 비워 둡니다.
  var CENTERS = [ // 중심지 (g는 속한 지역생활권 번호, main은 지역중심지 여부, r은 배후권의 반지름)
    { x: 0.3, y: 0.48, g: 0, main: true, r: 34 },
    { x: 0.14, y: 0.2, g: 0, r: 24 }, { x: 0.15, y: 0.78, g: 0, r: 24 }, { x: 0.4, y: 0.8, g: 0, r: 24 }, { x: 0.42, y: 0.2, g: 0, r: 24 },
    { x: 0.72, y: 0.3, g: 1, main: true, r: 34 },
    { x: 0.87, y: 0.2, g: 1, r: 24 }, { x: 0.6, y: 0.5, g: 1, r: 24 }, { x: 0.88, y: 0.52, g: 1, r: 24 },
    { x: 0.68, y: 0.74, g: 2, main: true, r: 34 },
    { x: 0.87, y: 0.8, g: 2, r: 24 }
  ];
  var TINTS = [34, 14, 54]; // 지역생활권마다 다르게 칠하는 파랑의 진하기(%)
  function catchments() {
    // 격자가 속한 중심지의 번호를 돌려줍니다. 어느 생활권에도 들지 않으면 -1입니다.
    function member(c, r) {
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return -1;
      var best = -1, bestD = Infinity, inside = false;
      CENTERS.forEach(function (p, i) {
        var dx = c * CELL + CELL / 2 - px(p), dy = r * CELL + CELL / 2 - py(p), d = dx * dx + dy * dy;
        if (d <= p.r * p.r) inside = true;
        if (d < bestD) { bestD = d; best = i; }
      });
      return inside ? best : -1;
    }
    function group(i) { return i < 0 ? -1 : CENTERS[i].g; }
    var h = "", thin = "", thick = "";
    for (var r = -1; r < ROWS; r++) {
      for (var c = -1; c < COLS; c++) {
        var me = member(c, r);
        if (me >= 0) {
          h += '<rect x="' + (c * CELL + 0.5) + '" y="' + (r * CELL + 0.5) + '" width="' + (CELL - 1) + '" height="' + (CELL - 1) +
            '" style="fill:color-mix(in srgb,var(--brand) ' + TINTS[group(me)] + '%,var(--bg))"/>';
        }
        // 옆 격자와 아래 격자의 소속이 다르면 그 사이에 경계선을 긋습니다.
        [[c + 1, r, "M" + (c + 1) * CELL + " " + r * CELL + "v" + CELL], [c, r + 1, "M" + c * CELL + " " + (r + 1) * CELL + "h" + CELL]].forEach(function (n) {
          var other = member(n[0], n[1]);
          if (group(other) !== group(me)) thick += n[2];
          else if (other !== me) thin += n[2];
        });
      }
    }
    h += '<path d="' + thin + '" style="fill:none;stroke:var(--brand);stroke-width:1.2;stroke-linecap:square"/>';
    h += '<path d="' + thick + '" style="fill:none;stroke:var(--ink);stroke-width:2.6;stroke-linecap:square"/>';
    // 생활중심지를 지역중심지와 잇고, 지역중심지끼리 잇습니다.
    var mains = CENTERS.filter(function (p) { return p.main; });
    CENTERS.forEach(function (p) {
      if (p.main) return;
      var m = mains[p.g];
      h += '<line x1="' + px(p) + '" y1="' + py(p) + '" x2="' + px(m) + '" y2="' + py(m) + '" style="stroke:var(--ink);stroke-width:1"/>';
    });
    [[0, 1], [0, 2], [1, 2]].forEach(function (l) {
      var a = mains[l[0]], b = mains[l[1]];
      h += '<line x1="' + px(a) + '" y1="' + py(a) + '" x2="' + px(b) + '" y2="' + py(b) + '" style="stroke:var(--hi);stroke-width:2.4"/>';
    });
    CENTERS.forEach(function (p) {
      h += p.main
        ? '<circle cx="' + px(p) + '" cy="' + py(p) + '" r="7.5" style="fill:var(--hi);stroke:var(--bg);stroke-width:1.8"/>'
        : '<circle cx="' + px(p) + '" cy="' + py(p) + '" r="3.2" style="fill:var(--bg);stroke:var(--ink);stroke-width:1.4"/>';
    });
    return h;
  }

  // 3번 그림: 왼쪽의 1·2차년도 모형이 가운데 S-Sim으로 묶이고, S-Sim이 오른쪽의 계획 단계 세 개에 쓰입니다.
  function planCycle() {
    var text = 'style="font-size:10px;font-weight:700;text-anchor:middle;dominant-baseline:central;fill:';
    // 화살촉 모양을 한 번 정해 두고 선 끝에 붙여 씁니다.
    var h = '<defs><marker id="arr-plan" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">' +
      '<path d="M0 0L10 5L0 10z" style="fill:var(--brand)"/></marker></defs>';
    function box(x, y, w, bh, label) {
      return '<rect x="' + (x - w / 2) + '" y="' + (y - bh / 2) + '" width="' + w + '" height="' + bh + '" rx="3" style="fill:var(--bg);stroke:var(--brand);stroke-width:1.4"/>' +
        '<text x="' + x + '" y="' + y + '" ' + text + 'var(--ink)">' + label + "</text>";
    }
    function arrow(x1, y1, x2, y2) {
      return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" marker-end="url(#arr-plan)" style="stroke:var(--brand);stroke-width:1.6;fill:none"/>';
    }
    var cy = H / 2;
    h += box(39, 48, 68, 26, "1차년도 모형") + box(39, 102, 68, 26, "2차년도 모형");
    h += arrow(73, 48, 93, cy - 8) + arrow(73, 102, 93, cy + 8);
    [["계획 수립", 30], ["계획 협의", cy], ["계획 점검", 120]].forEach(function (n, i) {
      h += arrow(147, cy + (i - 1) * 9, 171, n[1]);
      h += box(204, n[1], 62, 26, n[0]);
    });
    h += '<rect x="94" y="' + (cy - 24) + '" width="52" height="48" rx="3" style="fill:var(--hi)"/>';
    h += '<text x="120" y="' + cy + '" ' + text + '#14283d;font-size:13px">S-Sim</text>';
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
  S.bizYears.forEach(function (b) {
    var card = el("article", "card year");
    card.appendChild(el("span", "label", b.label + " · " + b.year));
    card.appendChild(el("p", "", b.result));
    // 그해의 보고서를 한 줄씩 넣습니다. 링크가 있으면 줄 전체가 링크가 됩니다.
    var list = el("ul", "reports");
    S.bizReports.forEach(function (r) {
      if (r.year !== b.year) return;
      var li = el("li");
      var row = el(r.url ? "a" : "div", "rep");
      if (r.url) { row.href = r.url; row.target = "_blank"; row.rel = "noopener"; }
      row.appendChild(el("span", "", r.title));
      row.appendChild(el("span", r.url ? "btn-mini" : "btn-mini btn-mini-off", r.url ? "보고서" : "준비 중"));
      li.appendChild(row);
      list.appendChild(li);
    });
    // 목록의 마지막 줄을 누르면 행사/활동 기록으로 가서 그해의 탭을 엽니다.
    var evLi = el("li");
    var evRow = el("a", "rep");
    evRow.href = "#events";
    evRow.addEventListener("click", function () { showYear(b.year); });
    evRow.appendChild(el("span", "", "행사/활동 기록"));
    evRow.appendChild(el("span", "btn-mini", "보기"));
    evLi.appendChild(evRow);
    list.appendChild(evLi);
    card.appendChild(list);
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
    var thumb = m.img ? image("thumb", m.img, m.imgAlt) : el("div", "thumb");
    // 주소가 있으면 그림 자체가 새 창으로 여는 링크가 됩니다. 오른쪽 아래의 "열기" 표시로 누를 수 있음을 알립니다.
    if (m.url) {
      var open = el("a", "thumb-link");
      open.href = m.url;
      open.target = "_blank";
      open.rel = "noopener";
      open.setAttribute("aria-label", m.title + " 열기(새 창)");
      open.appendChild(thumb);
      open.appendChild(el("span", "thumb-open", "열기 ↗"));
      card.appendChild(open);
    } else {
      card.appendChild(thumb);
    }
    // 상태 표시 옆에 "1차년도 · 2024" 같은 연도를 붙입니다.
    var meta = el("div", "mapmeta");
    meta.appendChild(el("span", "tag" + (m.status === "공개" ? " tag-on" : ""), m.status));
    if (m.year) meta.appendChild(el("span", "label", m.year));
    card.appendChild(meta);
    card.appendChild(el("h3", "", m.title));
    card.appendChild(el("p", "", m.desc));
    maps.appendChild(card);
  });

  // 행사 기록
  var events = document.getElementById("event-list");
  // 연도별 탭을 목록 위에 만듭니다. 탭을 누르면 그 연도의 행사만 보입니다.
  var tabs = el("div", "tabs");
  tabs.setAttribute("role", "group");
  tabs.setAttribute("aria-label", "연도 선택");
  events.parentNode.insertBefore(tabs, events);
  function showYear(year) {
    tabs.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.textContent === year ? "true" : "false");
    });
    events.querySelectorAll("li").forEach(function (li) { li.hidden = li.dataset.year !== year; });
  }
  // 탭은 사업 기간인 2024, 2025, 2026 순서로 고정해 둡니다.
  var YEARS = ["2024", "2025", "2026"];
  YEARS.forEach(function (year) {
    var tab = el("button", "tab", year);
    tab.type = "button";
    tab.addEventListener("click", function () { showYear(year); });
    tabs.appendChild(tab);
  });
  var lastYear = "";
  S.events.forEach(function (e) {
    // 날짜의 앞 네 자리가 연도입니다. 날짜를 모르는 행사는 바로 위 행사의 연도에 둡니다.
    var year = /^\d{4}/.test(e.date) ? e.date.slice(0, 4) : lastYear;
    lastYear = year;
    var li = el("li");
    li.dataset.year = year;
    li.appendChild(el("span", "date", e.date));
    var body = el("div");
    body.appendChild(el("b", "", e.name));
    // 자료 페이지가 있는 행사는 행사명 끝에 작은 버튼을 붙입니다.
    if (e.url) {
      var more = el("a", "btn-mini", "자료 보기");
      more.href = e.url;
      // 외부 사이트는 새 탭에서 엽니다.
      if (e.url.indexOf("http") === 0) {
        more.target = "_blank";
        more.rel = "noopener";
      }
      body.appendChild(more);
    }
    body.appendChild(el("p", "", e.desc));
    li.appendChild(body);
    events.appendChild(li);
  });
  // 기록이 없는 연도에는 "준비 중" 줄을 넣습니다.
  YEARS.forEach(function (year) {
    if (events.querySelector('li[data-year="' + year + '"]')) return;
    var empty = el("li", "", "준비 중");
    empty.dataset.year = year;
    events.appendChild(empty);
  });
  // 처음에는 가장 최근 연도를 보여 줍니다.
  showYear(YEARS[YEARS.length - 1]);

  // 소식
  var news = document.getElementById("news-list");
  // 소식이 한 건도 없으면 섹션을 통째로 숨깁니다.
  if (!S.news.length) document.getElementById("news").hidden = true;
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
  fill("host", S.host);
  fill("partners", S.partners.join("\n"));
  fill("license", S.license);
  // 문의 문구에서 "메일"이라는 낱말만 메일 쓰기 링크로 바꿉니다.
  var contact = document.getElementById("contact"), cut = S.contact.indexOf("메일");
  var mail = el("a", "", "메일");
  mail.href = "mailto:" + S.contactEmail;
  contact.append(S.contact.slice(0, cut), mail, S.contact.slice(cut + 2));

  // 스크롤할 때 지금 보고 있는 섹션의 메뉴를 표시합니다.
  // IntersectionObserver는 요소가 화면의 정해진 구역에 들어오고 나가는 때를 알려 주는 브라우저 기능입니다.
  // 상단 메뉴와 오른쪽 이동 메뉴의 점을 함께 표시합니다.
  var links = document.querySelectorAll(".site-header nav a, .side .dot");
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
