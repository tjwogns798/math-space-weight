// ===== 설정 =====
// API_URL: Apps Script 웹 앱 주소(…/exec). 비워 두면 "테스트 모드"로 동작합니다.
//          (테스트 모드에서는 이 기기 안에만 기록되고, 교사 비밀번호는 snow1234)
//          ※ 5학년 직육면체 게임과 기록이 섞이지 않도록 새 구글 시트·Apps Script를 따로 만들어 연결하세요.
window.APP_CONFIG = {
  API_URL: '',
  QUIZ_INTERVAL: 25,   // 몇 초마다 문제가 나올지
  START_LIVES: 3,
  MAX_LIVES: 5,
};

// 차시 목록 (id는 구글 시트 [설정] 탭의 차시ID와 같아야 합니다)
window.LESSONS = [
  { id: '1', no: '1차시', title: '들이 비교하기', sub: '옮겨 담기 · 같은 컵으로 재기', icon: '🫖', ready: true },
  { id: '2', no: '2차시', title: '들이의 단위', sub: 'L와 mL · 눈금 읽기 · 어림', icon: '🥛', ready: true },
  { id: '3', no: '3차시', title: '들이의 덧셈과 뺄셈', sub: '받아올림 · 받아내림', icon: '🧃', ready: true },
  { id: '4', no: '4차시', title: '무게 비교하기', sub: '양팔 저울 · 단위 물건', icon: '⚖️', ready: true },
  { id: '5', no: '5차시', title: '무게의 단위', sub: 'kg · g · t · 저울 읽기 · 어림', icon: '🍎', ready: true },
  { id: '6', no: '6차시', title: '무게의 덧셈과 뺄셈', sub: '받아올림 · 받아내림', icon: '🎒', ready: true },
  { id: 'final', no: '단원 평가', title: '외계인 대장전', sub: '열린 차시 문제 모두 · 대왕 외계인 자주 등장', icon: '👑', ready: true },
];
