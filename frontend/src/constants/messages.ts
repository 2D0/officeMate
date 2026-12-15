export const APP_NAME = "OfficeMate";

export const TAB = { leave: "휴가", rooms: "회의실", people: "조직", chat: "챗봇", more: "더보기" } as const;

export const TAB_BAR_LABEL = "탭";

export const LOGIN = {
  note: "회사 계정으로 로그인해 주세요.",
  joined: "가입했어요. 로그인해 주세요.",
  email: "이메일",
  password: "비밀번호",
  submit: "로그인",
  toSignup: "회원가입",
  checkInput: "이메일과 비밀번호를 확인해 주세요.",
  wrongAccount: "이메일이나 비밀번호가 맞지 않아요.",
  failed: "로그인하지 못했어요. 잠시 뒤에 다시 해 주세요.",
} as const;

export const SIGNUP = {
  title: "회원가입",
  name: "이름",
  email: LOGIN.email,
  password: (leastLength: number) => `비밀번호 (${leastLength}자 이상)`,
  submit: "가입하기",
  toLogin: "로그인으로 돌아가기",
  checkInput: "이름, 이메일, 비밀번호를 확인해 주세요.",
  taken: "이미 가입한 이메일이에요.",
  failed: "가입하지 못했어요. 잠시 뒤에 다시 해 주세요.",
} as const;

export const MOCK = {
  note: "서버 없이 더미 계정으로 들어가요.",
  account: (name: string, email: string, password: string) => `${name}: ${email} / ${password}`,
} as const;

export const ROLE = { ROLE_USER: "직원", ROLE_ADMIN: "관리자" } as const;

export const SESSION = {
  signedInAs: (name: string) => `${name} 계정으로 들어와 있어요.`,
  logout: "로그아웃",
} as const;

export const SCREEN = {
  notReady: "아직 만들지 않은 화면이에요.",
  loading: "불러오는 중이에요.",
  loadFailed: "불러오지 못했어요.",
  retry: "다시 시도",
} as const;

export const NOT_FOUND = {
  title: "없는 화면이에요",
  note: "주소를 다시 확인해 주세요.",
  toFirstScreen: "첫 화면으로 가기",
} as const;

const FAILED = "처리하지 못했어요. 잠시 뒤에 다시 해 주세요.";

export const COMMON = {
  previous: "이전",
  next: "다음",
  pages: "쪽 이동",
  close: "닫기",
  save: "저장",
  remove: "삭제",
  edit: "수정",
  add: "추가",
  search: "검색",
  back: "돌아가기",
} as const;

export const PEOPLE = {
  department: "부서",
  allDepartments: "전체",
  name: "이름",
  head: "부서장",
  noHead: "없음",
  noDepartment: "부서 없음",
  employeeNote: (department: string, email: string) => `${department} · ${email}`,
  noEmployees: "찾는 직원이 없어요.",
  manage: "부서 관리",
  newName: "새 부서 이름",
  departmentName: "부서 이름",
  memberCount: (count: number) => `직원 ${count}명`,
  removeTitle: (name: string) => `${name} 부서를 지울까요?`,
  checkName: "부서 이름을 확인해 주세요.",
  nameTaken: "이미 있는 부서 이름이에요.",
  hasMembers: "직원이 있는 부서는 지울 수 없어요.",
  failed: FAILED,
} as const;

export const LEAVE = {
  request: "휴가 신청",
  balance: (remaining: number, total: number) => `남은 연차 ${remaining}일 / ${total}일`,
  mineTab: "내 신청",
  pendingTab: (count: number) => `승인 대기 ${count}`,
  kind: { annual: "연차", half: "반차" },
  status: { pending: "대기", approved: "승인", rejected: "반려", canceled: "취소" },
  kindLabel: "종류",
  startDate: "시작 날짜",
  endDate: "끝 날짜 (하루면 비워 두기)",
  reason: "사유",
  submit: "신청하기",
  itemTitle: (kind: string, days: number) => `${kind} ${days}일`,
  requestedBy: (name: string, title: string) => `${name} · ${title}`,
  period: (startDate: string, endDate: string) => (startDate === endDate ? startDate : `${startDate} ~ ${endDate}`),
  noMine: "신청한 휴가가 없어요.",
  noPending: "기다리는 신청이 없어요.",
  cancel: "신청 취소",
  cancelTitle: "이 신청을 취소할까요?",
  approve: "승인",
  approveTitle: (name: string) => `${name} 님의 휴가를 승인할까요?`,
  reject: "반려",
  rejectTitle: (name: string) => `${name} 님의 휴가를 반려할까요?`,
  checkInput: "종류와 날짜를 확인해 주세요.",
  overlap: "이미 신청한 기간과 겹쳐요.",
  overBalance: "남은 연차보다 길어요.",
  cannotCancel: "대기 중인 신청만 취소할 수 있어요.",
  notAllowed: "같은 부서의 부서장만 처리할 수 있어요.",
  failed: FAILED,
} as const;

export const ROOMS = {
  reserve: "회의실 예약",
  manage: "회의실 관리",
  date: "날짜",
  startTime: "시작 시간",
  endTime: "끝 시간",
  attendees: "인원",
  find: "빈 회의실 찾기",
  rule: "09시부터 18시 사이, 한 번에 2시간까지 예약해요.",
  capacity: (count: number) => `${count}명까지`,
  when: (date: string, startTime: string, endTime: string) => `${date} ${startTime}~${endTime}`,
  reservationNote: (when: string, attendees: number) => `${when} · ${attendees}명`,
  noMine: "예약한 회의실이 없어요.",
  noFree: "그 시간에 빈 회의실이 없어요.",
  noRooms: "등록한 회의실이 없어요.",
  reserveOne: "예약",
  reserveTitle: (name: string) => `${name} 예약할까요?`,
  cancel: "예약 취소",
  cancelTitle: "이 예약을 취소할까요?",
  roomName: "회의실 이름",
  roomCapacity: "정원",
  removeTitle: (name: string) => `${name} 회의실을 지울까요?`,
  checkSlot: "날짜와 시간, 인원을 확인해 주세요.",
  checkRoom: "이름과 정원을 확인해 주세요.",
  taken: "그 시간에 이미 예약이 있어요.",
  overCapacity: "정원보다 인원이 많아요.",
  pastCancel: "지난 예약은 취소할 수 없어요.",
  nameTaken: "이미 있는 회의실 이름이에요.",
  failed: FAILED,
} as const;

export const CHAT = {
  empty: "무엇이든 물어보세요.",
  emptyNote: "사내 규정과 내 휴가, 회의실 예약을 물어볼 수 있어요.",
  question: "질문",
  send: "보내기",
  checkQuestion: (longest: number) => `질문은 한 글자 이상 ${longest}자까지 적을 수 있어요.`,
  failed: "답을 받지 못했어요. 잠시 뒤에 다시 해 주세요.",
} as const;

export const MORE = { profile: "내 정보 수정", documents: "규정 문서" } as const;

export const PROFILE = {
  email: "이메일",
  name: "이름",
  checkName: "이름을 확인해 주세요.",
  failed: FAILED,
} as const;

export const DOCUMENTS = {
  file: "문서 파일",
  category: "분류",
  categories: { hr: "인사", leave: "휴가", rooms: "회의실", etc: "기타" },
  upload: "올리기",
  note: (category: string, uploadedOn: string) => `${category} · ${uploadedOn}`,
  none: "올린 문서가 없어요.",
  removeTitle: (title: string) => `${title} 문서를 지울까요?`,
  question: "검색 테스트 질문",
  noPassages: "관련 문단을 찾지 못했어요.",
  checkUpload: "파일과 분류를 확인해 주세요.",
  failed: FAILED,
} as const;
