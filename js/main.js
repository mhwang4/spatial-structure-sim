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

  // 첫 화면의 개념도를 그립니다. 실제 자료가 아니라 격자 인구 분포를 흉내 낸 그림입니다.
  // stage 1: 현재 분포, 2: 인구가 줄어든 분포, 3: 중심지(노랑)와 생활권(점선 원) 표시
  var COLS = 24, ROWS = 15, CELL = 10;
  var PEAKS = [ // 인구가 모인 곳 (x, y는 0~1 위치, a는 높이, s는 퍼진 정도)
    { x: 0.3, y: 0.45, a: 1, s: 0.13 },
    { x: 0.72, y: 0.32, a: 0.62, s: 0.09 },
    { x: 0.58, y: 0.78, a: 0.48, s: 0.08 },
    { x: 0.12, y: 0.82, a: 0.3, s: 0.06 }
  ];
  function diagram(stage, label) {
    var seed = 20260; // 매번 같은 그림이 나오도록 고정한 난수 씨앗
    function rand() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
    var centers = PEAKS.slice(0, 3);
    var h = "";
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var u = c / (COLS - 1), v = r / (ROWS - 1);
        var d = rand() * 0.16;
        PEAKS.forEach(function (p) {
          d += p.a * Math.exp(-((u - p.x) * (u - p.x) + (v - p.y) * (v - p.y)) / (2 * p.s * p.s));
        });
        if (stage >= 2) d *= 0.45 + 0.55 * Math.min(1, d * 1.3);
        var pos = 'x="' + (c * CELL + 0.5) + '" y="' + (r * CELL + 0.5) + '" width="' + (CELL - 1) + '" height="' + (CELL - 1) + '"';
        var isCenter = stage >= 3 && centers.some(function (p) {
          return Math.abs(u - p.x) < 0.03 && Math.abs(v - p.y) < 0.05;
        });
        if (isCenter) {
          h += "<rect " + pos + ' style="fill:var(--hi);stroke:var(--ink)"/>';
          continue;
        }
        var pct = Math.round(Math.min(1, d) * 88);
        if (pct < 10) continue;
        h += "<rect " + pos + ' style="fill:color-mix(in srgb,var(--ink) ' + pct + '%,var(--plane))"/>';
      }
    }
    if (stage >= 3) {
      centers.forEach(function (p) {
        h += '<circle cx="' + (p.x * (COLS - 1) * CELL + CELL / 2) + '" cy="' + (p.y * (ROWS - 1) * CELL + CELL / 2) +
          '" r="' + (p.s * COLS * CELL * 0.9) + '" style="fill:none;stroke:var(--ink);stroke-width:1.2;stroke-dasharray:4 3"/>';
      });
    }
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 " + COLS * CELL + " " + ROWS * CELL);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
    svg.innerHTML = h;
    return svg;
  }

  // 첫 화면
  fill("brand", S.shortTitle);
  fill("hero-meta", S.org + " · " + S.period);
  fill("hero-title", S.title);
  fill("hero-summary", S.summary);

  // 연차별 도판: data.js에 img가 있으면 그 그림을, 없으면 개념도를 씁니다.
  var tri = document.getElementById("tri");
  S.years.forEach(function (y, i) {
    var fig = el("figure");
    fig.appendChild(y.img ? image("", y.img, y.imgAlt) : diagram(i + 1, y.label + " 개념도"));
    var cap = el("figcaption");
    cap.appendChild(el("b", "", y.label + " · " + y.year));
    cap.appendChild(el("span", "", y.short));
    fig.appendChild(cap);
    tri.appendChild(fig);
  });

  var stats = document.getElementById("stats");
  S.stats.forEach(function (s) {
    var div = el("div", "stat");
    div.appendChild(el("dt", "", s.label));
    div.appendChild(el("dd", "", s.value));
    stats.appendChild(div);
  });

  // 연차별 연구보고서
  var years = document.getElementById("year-cards");
  S.years.forEach(function (y) {
    var card = el("article", "card year");
    card.appendChild(el("span", "label", y.label + " · " + y.year));
    card.appendChild(el("h3", "", y.title));
    card.appendChild(el("p", "q", y.question));
    card.appendChild(el("p", "", y.result));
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

  // 웹지도
  var maps = document.getElementById("map-cards");
  S.maps.forEach(function (m) {
    var card = el("article", "card");
    card.appendChild(m.img ? image("thumb", m.img, m.imgAlt) : el("div", "thumb"));
    card.appendChild(el("span", "tag" + (m.status === "공개" ? " tag-on" : ""), m.status));
    card.appendChild(el("h3", "", m.title));
    card.appendChild(el("p", "", m.desc));
    if (m.url) {
      var btns = el("div", "btns");
      btns.appendChild(button("지도 열기", m.url));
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
})();
