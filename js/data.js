// 사이트에 들어가는 모든 내용입니다. 문구를 고칠 때는 이 파일만 고치면 됩니다.
// "TODO:"로 시작하는 값은 아직 확인하지 못한 내용입니다.
// url이 빈 문자열("")이면 버튼이 "준비 중"으로 표시됩니다.
window.SITE = {
  // 첫 화면
  title: "인구감소시대, 지역맞춤형 공간구조 분석‧시뮬레이션 모형 개발 연구",
  shortTitle: "공간구조 분석‧시뮬레이션 모형 개발 연구", // 상단 메뉴 왼쪽에 쓰는 짧은 이름
  org: "국토연구원",
  period: "2024-2027년",
  summary: "TODO: 사업을 한 문장으로 정의하는 문구를 씁니다.",

  // 핵심 수치 (value는 숫자, label은 설명)
  stats: [
    { value: "3", label: "연차별 연구보고서" },
    { value: "TODO", label: "TODO: 핵심 수치의 설명을 씁니다." },
    { value: "TODO", label: "TODO: 핵심 수치의 설명을 씁니다." }
  ],

  // 연차별 성과 (title은 보고서 제목, short는 첫 화면 도판 아래에 쓰는 짧은 설명)
  years: [
    {
      label: "1차년도",
      year: "2024",
      short: "TODO: 도판 아래에 넣을 짧은 설명",
      title: "TODO: 1차년도 보고서 제목을 씁니다.",
      question: "TODO: 1차년도의 질문을 씁니다.",
      result: "TODO: 1차년도의 핵심 결과를 1~2줄로 씁니다.",
      img: "",
      imgAlt: "",
      reportUrl: "",
      bizReportUrl: ""
    },
    {
      label: "2차년도",
      year: "2025",
      short: "TODO: 도판 아래에 넣을 짧은 설명",
      title: "TODO: 2차년도 보고서 제목을 씁니다.",
      question: "TODO: 2차년도의 질문을 씁니다.",
      result: "TODO: 2차년도의 핵심 결과를 1~2줄로 씁니다.",
      img: "",
      imgAlt: "",
      reportUrl: "",
      bizReportUrl: ""
    },
    {
      label: "3차년도",
      year: "2026",
      short: "TODO: 도판 아래에 넣을 짧은 설명",
      title: "TODO: 3차년도 보고서 제목을 씁니다.",
      question: "TODO: 3차년도의 질문을 씁니다.",
      result: "TODO: 3차년도의 핵심 결과를 1~2줄로 씁니다. 공간구조 시뮬레이션 도구 S-Sim(QGIS 도구상자)을 소개합니다.",
      img: "",
      imgAlt: "",
      reportUrl: "",
      bizReportUrl: ""
    }
  ],

  // 웹지도 (status는 "공개" 또는 "준비 중")
  maps: [
    {
      title: "TODO: 첫 번째 지도의 질문형 제목을 씁니다.",
      desc: "TODO: 지도가 무엇을 보여 주는지 2~3줄로 씁니다.",
      status: "준비 중",
      img: "",
      imgAlt: "",
      url: ""
    },
    {
      title: "TODO: 두 번째 지도의 질문형 제목을 씁니다.",
      desc: "TODO: 지도가 무엇을 보여 주는지 2~3줄로 씁니다.",
      status: "준비 중",
      img: "",
      imgAlt: "",
      url: ""
    }
  ],

  // 행사 기록 (최근 행사를 위에 둡니다)
  events: [
    {
      date: "TODO: 날짜",
      name: "TODO: 행사명",
      desc: "TODO: 행사를 한 줄로 설명합니다.",
      url: ""
    }
  ],

  // 소식 (최근 소식을 위에 둡니다)
  news: [
    {
      date: "TODO: 날짜",
      text: "TODO: 소식을 한 줄로 씁니다.",
      url: ""
    }
  ],

  // 하단
  team: "TODO: 연구진 이름과 소속을 씁니다.",
  citation: "TODO: 권장 인용 문구를 씁니다.",
  license: "TODO: 공공누리 유형을 씁니다.",
  contact: "TODO: 연락처를 씁니다."
};
