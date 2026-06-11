const heroCard = document.getElementById("heroCard");
const inputPanel = document.getElementById("inputPanel");
const resultPanel = document.getElementById("resultPanel");
const backBtn = document.getElementById("backBtn");
const analyzeBtn = document.getElementById("analyzeBtn");
const resetBtn = document.getElementById("resetBtn");
const newsText = document.getElementById("newsText");
const fakeScoreEl = document.getElementById("fakeScore");
const truthScoreEl = document.getElementById("truthScore");
const riskText = document.getElementById("riskText");
const reasonsEl = document.getElementById("reasons");
const fakeCircle = document.getElementById("fakeCircle");

heroCard.addEventListener("click", () => {
  heroCard.classList.add("hidden");
  inputPanel.classList.remove("hidden");
  newsText.focus();
});

backBtn.addEventListener("click", goHome);
resetBtn.addEventListener("click", () => {
  resultPanel.classList.add("hidden");
  inputPanel.classList.remove("hidden");
  newsText.focus();
});

analyzeBtn.addEventListener("click", () => {
  const text = newsText.value.trim();

  if (text.length < 20) {
    alert("뉴스 내용을 조금 더 길게 입력해주세요.");
    return;
  }

  const result = analyzeNews(text);
  showResult(result);
});

function goHome() {
  inputPanel.classList.add("hidden");
  resultPanel.classList.add("hidden");
  heroCard.classList.remove("hidden");
}

function analyzeNews(text) {
  let fake = 35;
  const reasons = [];

  const sensationalWords = [
    "충격", "경악", "소름", "단독", "속보", "절대", "무조건", "100%", "난리", "분노",
    "숨겨진 진실", "아무도 몰랐던", "대박", "조작", "폭로", "긴급"
  ];

  const sourceWords = ["정부", "경찰", "검찰", "법원", "연구", "논문", "공식", "발표", "자료", "통계", "전문가", "기관"];
  const datePattern = /(\d{4}년|\d{1,2}월|오늘|어제|지난|최근)/;
  const numberPattern = /\d+[%명건원억만천]?/;
  const quotePattern = /[“”"']/;
  const urlPattern = /(https?:\/\/|www\.|\.com|\.kr|\.org)/;

  const sensationalCount = sensationalWords.filter(word => text.includes(word)).length;
  const sourceCount = sourceWords.filter(word => text.includes(word)).length;

  if (sensationalCount >= 3) {
    fake += 25;
    reasons.push("자극적이거나 선동적인 표현이 여러 개 포함되어 있습니다.");
  } else if (sensationalCount >= 1) {
    fake += 12;
    reasons.push("일부 자극적인 표현이 포함되어 있어 주의가 필요합니다.");
  } else {
    fake -= 8;
    reasons.push("과도하게 자극적인 표현은 많지 않습니다.");
  }

  if (sourceCount >= 2 || urlPattern.test(text)) {
    fake -= 18;
    reasons.push("기관, 자료, 출처로 보이는 표현이 포함되어 신뢰도를 높입니다.");
  } else {
    fake += 18;
    reasons.push("확인 가능한 출처나 기관명이 부족합니다.");
  }

  if (datePattern.test(text)) {
    fake -= 10;
    reasons.push("날짜나 시점 정보가 있어 사실 확인에 도움이 됩니다.");
  } else {
    fake += 10;
    reasons.push("언제 발생한 일인지 시점 정보가 부족합니다.");
  }

  if (numberPattern.test(text)) {
    fake -= 8;
    reasons.push("수치 정보가 포함되어 있습니다. 다만 출처 확인은 필요합니다.");
  } else {
    fake += 8;
    reasons.push("구체적인 숫자나 자료가 부족합니다.");
  }

  if (quotePattern.test(text)) {
    fake -= 5;
    reasons.push("인용 표현이 있어 주장 근거를 제시하려는 구조가 보입니다.");
  } else {
    fake += 5;
    reasons.push("직접 인용이나 발언 근거가 부족합니다.");
  }

  if (text.length < 80) {
    fake += 10;
    reasons.push("본문이 짧아 맥락을 충분히 판단하기 어렵습니다.");
  } else if (text.length > 400) {
    fake -= 5;
    reasons.push("본문이 비교적 길어 판단할 단서가 더 많습니다.");
  }

  fake = Math.max(5, Math.min(95, fake));
  const truth = 100 - fake;

  let level = "낮음";
  let color = "#2563eb";
  if (fake >= 70) {
    level = "높음 · 주의 필요";
    color = "#dc2626";
  } else if (fake >= 45) {
    level = "보통 · 추가 확인 권장";
    color = "#f59e0b";
  }

  return { fake, truth, reasons, level, color };
}

function showResult(result) {
  inputPanel.classList.add("hidden");
  resultPanel.classList.remove("hidden");

  fakeScoreEl.textContent = `${result.fake}%`;
  truthScoreEl.textContent = `${result.truth}%`;
  riskText.textContent = result.level;
  fakeCircle.style.background = `conic-gradient(${result.color} ${result.fake * 3.6}deg, #e2e8f0 0deg)`;
  fakeScoreEl.style.color = result.color;

  reasonsEl.innerHTML = "";
  result.reasons.slice(0, 6).forEach(reason => {
    const li = document.createElement("li");
    li.textContent = reason;
    reasonsEl.appendChild(li);
  });
}
