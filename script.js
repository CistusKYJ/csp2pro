/*
Name: 김윤재
Date: 2026-04-19
Section: Script
File Description: 황당한 지각 사유 자판기 상호작용 스크립트입니다.
*/
(function () {
  "use strict";

  const MAX_HISTORY = 5;
  const SUBJECTS = [
    "우리 집 고양이가",
    "엘리베이터 안의 비둘기가",
    "아파트 경비 로봇이",
    "동네 붕어빵 냄새가",
    "어젯밤 꿈속 해설자가",
    "집 앞 자판기가",
    "베란다의 선인장이",
    "제 그림자가"
  ];
  const OBJECTS = [
    "제 노트북을 냉동실에 숨겼어요",
    "출근용 신발에 GPS를 달아 놓았어요",
    "제 가방을 회의 중이라고 판단했어요",
    "알람 시계를 철학 토론에 끌고 갔어요",
    "버스카드를 잠시 우주 탐사에 보냈어요",
    "문 앞 열쇠를 도서관 분실물함처럼 정리했어요",
    "제 자전거를 예술 작품으로 전시했어요",
    "시간표를 팬케이크 레시피로 바꿔 놨어요"
  ];
  const CONSEQUENCES = {
    school: [
      "그래서 교문 앞에서 제 삶을 다시 계획해야 했어요.",
      "덕분에 교실 대신 문구점에서 인생 상담을 받고 왔어요.",
      "결국 지구과학실보다 편의점 삼각김밥 코너에 먼저 도착했어요."
    ],
    work: [
      "그래서 사무실 대신 카페에서 출근의 의미를 되새겼어요.",
      "덕분에 팀즈보다 떡볶이 가게 사장님께 먼저 보고했어요.",
      "결국 회의실보다 지하철 안내방송과 더 오래 대화했어요."
    ],
    general: [
      "그래서 목적지보다 제 정신을 먼저 찾아야 했어요.",
      "덕분에 오늘 일정이 다큐멘터리처럼 전개됐어요.",
      "결국 시간보다 상황 설명이 더 길어졌어요."
    ]
  };
  const TONE_PREFIXES = {
    dramatic: "정말 믿기 어렵겠지만",
    formal: "객관적으로 보고드리면",
    chaotic: "상황이 매우 복합적으로 꼬여서"
  };
  const BUTTON_LABELS = {
    dramatic: "비장한 핑계 뽑기",
    formal: "진지한 핑계 뽑기",
    chaotic: "혼란한 핑계 뽑기"
  };

  const state = {
    count: 0
  };

  const toneSelect = document.getElementById("tone-select");
  const targetSelect = document.getElementById("target-select");
  const generateButton = document.getElementById("generate-button");
  const clearHistoryButton = document.getElementById("clear-history-button");
  const excuseStage = document.getElementById("excuse-stage");
  const historyList = document.getElementById("history-list");
  const historyCount = document.getElementById("history-count");
  const statusBadge = document.getElementById("status-badge");

  /**
   * 배열에서 무작위 요소 하나를 고릅니다.
   *
   * @param {string[]} collection 무작위 선택 대상 배열입니다.
   * @returns {string} 선택된 문자열입니다.
   */
  function pickRandom(collection) {
    return collection[Math.floor(Math.random() * collection.length)];
  }

  /**
   * 선택한 옵션에 맞는 지각 사유 문장을 생성합니다.
   *
   * @param {string} tone 현재 선택된 분위기 값입니다.
   * @param {string} target 현재 선택된 대상 값입니다.
   * @returns {string} 완성된 지각 사유 문장입니다.
   */
  function buildExcuse(tone, target) {
    const prefix = TONE_PREFIXES[tone];
    const subject = pickRandom(SUBJECTS);
    const object = pickRandom(OBJECTS);
    const consequence = pickRandom(CONSEQUENCES[target]);

    return prefix + ", " + subject + " " + object + ". " + consequence;
  }

  /**
   * 현재 핑계 표시 영역에 넣을 카드 요소를 만듭니다.
   *
   * @param {string} text 화면에 표시할 핑계 문장입니다.
   * @returns {HTMLElement} 완성된 카드 요소입니다.
   */
  function createExcuseCard(text) {
    const card = document.createElement("article");
    const paragraph = document.createElement("p");

    card.classList.add("excuse-card");
    paragraph.textContent = text;
    card.appendChild(paragraph);

    return card;
  }

  /**
   * 기록 목록에 추가할 항목 요소를 만듭니다.
   *
   * @param {string} text 기록에 표시할 핑계 문장입니다.
   * @param {number} index 생성 순서 번호입니다.
   * @returns {HTMLLIElement} 완성된 목록 항목 요소입니다.
   */
  function createHistoryItem(text, index) {
    const item = document.createElement("li");
    const label = document.createElement("strong");
    const description = document.createElement("span");

    item.classList.add("history-item");
    label.textContent = "No." + index + " ";
    description.textContent = text;
    item.appendChild(label);
    item.appendChild(description);

    return item;
  }

  /**
   * 생성된 핑계를 결과 영역에 교체 렌더링합니다.
   *
   * @param {string} excuse 표시할 핑계 문장입니다.
   * @returns {void} 반환값은 없습니다.
   */
  function renderExcuse(excuse) {
    const nextCard = createExcuseCard(excuse);
    const currentCard = excuseStage.firstElementChild;

    if (currentCard) {
      excuseStage.replaceChild(nextCard, currentCard);
    } else {
      excuseStage.appendChild(nextCard);
    }
  }

  /**
   * 생성된 핑계를 기록 목록에 추가하고 최대 개수를 유지합니다.
   *
   * @param {string} excuse 기록할 핑계 문장입니다.
   * @returns {void} 반환값은 없습니다.
   */
  function addHistory(excuse) {
    const item = createHistoryItem(excuse, state.count);

    historyList.appendChild(item);

    while (historyList.children.length > MAX_HISTORY) {
      historyList.removeChild(historyList.firstElementChild);
    }

    historyCount.textContent = String(historyList.children.length) + "개";
  }

  /**
   * 드롭다운 선택값에 따라 버튼 텍스트와 강조 상태를 갱신합니다.
   *
   * @param {string} tone 현재 선택된 분위기 값입니다.
   * @returns {void} 반환값은 없습니다.
   */
  function updateButtonState(tone) {
    generateButton.textContent = BUTTON_LABELS[tone];
    generateButton.classList.toggle("is-armed", tone === "chaotic");
  }

  /**
   * 현재 상태를 기준으로 새 핑계를 생성하고 UI를 갱신합니다.
   *
   * @param {string} triggerSource 이벤트 발생 원인입니다.
   * @returns {void} 반환값은 없습니다.
   */
  function generateExcuse(triggerSource) {
    const tone = toneSelect.value;
    const target = targetSelect.value;
    const excuse = buildExcuse(tone, target);

    state.count += 1;
    renderExcuse(excuse);
    addHistory(excuse);
    statusBadge.textContent = triggerSource === "keyboard" ? "키보드 생성" : "버튼 생성";
  }

  /**
   * 생성 버튼 클릭에 반응하여 새 핑계를 만듭니다.
   *
   * @param {MouseEvent} event 클릭 이벤트 객체입니다.
   * @returns {void} 반환값은 없습니다.
   */
  function handleGenerateClick(event) {
    event.preventDefault();
    generateExcuse("button");
  }

  /**
   * 분위기 선택 변경에 반응하여 버튼 상태를 갱신합니다.
   *
   * @param {Event} event 변경 이벤트 객체입니다.
   * @returns {void} 반환값은 없습니다.
   */
  function handleToneChange(event) {
    updateButtonState(event.target.value);
    statusBadge.textContent = "설정 변경";
  }

  /**
   * 기록 비우기 버튼 클릭에 반응하여 생성 기록을 제거합니다.
   *
   * @param {MouseEvent} event 클릭 이벤트 객체입니다.
   * @returns {void} 반환값은 없습니다.
   */
  function handleClearHistory(event) {
    event.preventDefault();

    while (historyList.firstElementChild) {
      historyList.removeChild(historyList.firstElementChild);
    }

    historyCount.textContent = "0개";
    statusBadge.textContent = "기록 초기화";
  }

  /**
   * 스페이스바 입력에 반응하여 새 핑계를 만듭니다.
   *
   * @param {KeyboardEvent} event 키보드 이벤트 객체입니다.
   * @returns {void} 반환값은 없습니다.
   */
  function handleDocumentKeydown(event) {
    if (event.code === "Space" && event.target.tagName !== "SELECT" && event.target.tagName !== "BUTTON") {
      event.preventDefault();
      generateExcuse("keyboard");
    }
  }

  /**
   * 필요한 이벤트를 연결하고 초기 상태를 세팅합니다.
   *
   * @returns {void} 반환값은 없습니다.
   */
  function init() {
    updateButtonState(toneSelect.value);
    generateButton.addEventListener("click", handleGenerateClick);
    toneSelect.addEventListener("change", handleToneChange);
    clearHistoryButton.addEventListener("click", handleClearHistory);
    document.addEventListener("keydown", handleDocumentKeydown);
  }

  init();
}());
