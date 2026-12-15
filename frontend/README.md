# OfficeMate 프론트엔드

React 19, Vite 8, TypeScript 7, React Router 8, Zustand 5, Tailwind CSS 4, Base UI로 만든 화면이다. 로그인, 회원가입과 다섯 탭(휴가, 회의실, 조직, 챗봇, 더보기)의 기능 화면이 있다.

코드를 고치기 전에 [CONVENTIONS.md](CONVENTIONS.md)를 읽는다. 폴더 구조, 이름 규칙, 화면을 더하는 순서, 린트가 막는 것이 적혀 있다. AI에게 일을 맡길 때도 이 파일을 먼저 읽게 한다.

## 실행

Node.js 22.12 이상과 pnpm 12가 필요하다.

```bash
cd frontend
pnpm install
pnpm run dev
```

브라우저에서 <http://localhost:3000>을 연다.

| 명령                 | 하는 일                                                                            |
| -------------------- | ---------------------------------------------------------------------------------- |
| `pnpm run dev`       | 개발 서버를 3000번 포트로 띄운다                                                   |
| `pnpm run verify`    | 린트, 포맷 검사, 타입 검사, 테스트, 빌드를 차례로 돌린다. 커밋하기 전에 통과시킨다 |
| `pnpm run format`    | Oxfmt로 포맷을 맞춘다                                                              |
| `pnpm run lint`      | Oxlint로 검사한다                                                                  |
| `pnpm run typecheck` | 타입을 검사한다                                                                    |
| `pnpm run test`      | Vitest로 테스트를 돌린다                                                           |
| `pnpm run build`     | `dist/`에 빌드한다                                                                 |

## 서버 없이 쓰기와 서버에 붙이기

`VITE_API_BASE_URL`이 없거나 비어 있으면 서버를 부르지 않고 더미 계정으로 동작한다. 더미로 가입한 계정은 새로 고치면 사라진다.

| 더미 계정 | 이메일                  | 비밀번호 | 권한                      | 부서          |
| --------- | ----------------------- | -------- | ------------------------- | ------------- |
| 김직원    | `user@officemate.test`  | `1234`   | `ROLE_USER`               | 개발팀        |
| 최팀장    | `lead@officemate.test`  | `1234`   | `ROLE_USER`               | 개발팀 부서장 |
| 박관리    | `admin@officemate.test` | `1234`   | `ROLE_USER`, `ROLE_ADMIN` | 인사팀 부서장 |

더미 데이터는 브라우저의 메모리에만 있어 새로 고치면 처음 값으로 돌아간다. 부서장으로 들어가면 휴가 화면에 "승인 대기" 탭이, 관리자로 들어가면 부서 관리, 회의실 관리, 규정 문서가 보인다.

백엔드에 붙일 때는 `.env.example`을 `.env.local`로 복사하고 주소를 적는다. 백엔드의 CORS에는 `http://localhost:3000`을 허용한다.

```bash
VITE_API_BASE_URL=http://localhost:8080
```

`VITE_`로 시작하는 값은 빌드한 파일에 그대로 들어가 누구나 볼 수 있다. 키나 비밀번호는 적지 않는다.

## 화면

주소와 화면은 `src/router.ts` 한 곳에 적혀 있다. 화면 파일은 `src/pages/`에 있다.

| 주소                                             | 화면                                                           | 볼 수 있는 사람 |
| ------------------------------------------------ | -------------------------------------------------------------- | --------------- |
| `/login`, `/signup`                              | 로그인, 회원가입                                               | 누구나          |
| `/leave`                                         | 남은 연차, 내 신청 목록(쪽 나눔)과 취소, 부서장의 승인 대기 탭 | 로그인한 사람   |
| `/leave/new`                                     | 휴가 신청                                                      | 로그인한 사람   |
| `/rooms`                                         | 내 예약 목록과 취소                                            | 로그인한 사람   |
| `/rooms/new`                                     | 날짜, 시간, 인원으로 빈 회의실을 찾아 예약                     | 로그인한 사람   |
| `/rooms/manage`, `/rooms/manage/:id`             | 회의실 추가, 수정, 삭제                                        | 관리자          |
| `/people`                                        | 부서와 이름으로 직원 찾기                                      | 로그인한 사람   |
| `/people/departments`, `/people/departments/:id` | 부서 추가, 이름 수정, 부서장 지정, 삭제                        | 관리자          |
| `/chat`                                          | 질문하기와 내 대화                                             | 로그인한 사람   |
| `/more`, `/more/profile`                         | 내 정보와 이름 수정, 로그아웃                                  | 로그인한 사람   |
| `/more/documents`                                | 규정 문서 올리기, 목록, 삭제, 검색 테스트                      | 관리자          |

## 백엔드와 맞춰야 하는 것

아래는 백엔드 API가 정해지기 전에 프론트가 임시로 넣은 값이다. 정해지면 `src/api/<기능>Api.ts`(주소)와 `src/schemas/<기능>Schema.ts`(값의 모양)만 고친다. 화면은 그대로 둔다.

| 항목        | 지금 값                                                                                                                                                                                                                                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 로그인      | `POST /api/auth/login`, 요청 `{ email, password }`, 응답 `{ accessToken, email, name, roles }`                                                                                                                                                                                                                     |
| 회원가입    | `POST /api/auth/signup`, 요청 `{ name, email, password }`                                                                                                                                                                                                                                                          |
| 내 정보     | `GET /api/auth/me`, `PUT /api/auth/me` 요청 `{ name }`, 응답 `{ email, name, roles }`                                                                                                                                                                                                                              |
| 토큰        | 요청 헤더 `Authorization: Bearer <accessToken>`, 브라우저의 `localStorage`(`officemate.auth`)에 둔다                                                                                                                                                                                                               |
| 권한 이름   | `ROLE_USER`, `ROLE_ADMIN`                                                                                                                                                                                                                                                                                          |
| 부서        | `GET /api/departments` 응답 `[{ id, name, headEmail, memberCount }]`, `POST /api/departments` `{ name }`, `PUT /api/departments/{id}` `{ name, headEmail }`, `DELETE /api/departments/{id}`                                                                                                                        |
| 직원        | `GET /api/users?departmentId=&name=` 응답 `[{ email, name, departmentId, departmentName }]`                                                                                                                                                                                                                        |
| 휴가        | `GET /api/leaves/balance` 응답 `{ total, used, remaining }`, `GET /api/leaves/me?page=1` 응답 `{ items, page, pageCount }`, `POST /api/leaves` `{ kind, startDate, endDate, reason }`, `DELETE /api/leaves/{id}`(취소), `GET /api/leaves/pending`, `POST /api/leaves/{id}/approve`, `POST /api/leaves/{id}/reject` |
| 휴가 한 건  | `{ id, kind: "annual" \| "half", startDate, endDate, days, reason, status: "pending" \| "approved" \| "rejected" \| "canceled", requesterName }`                                                                                                                                                                   |
| 회의실      | `GET /api/rooms` 응답 `[{ id, name, capacity }]`, `POST /api/rooms`, `PUT /api/rooms/{id}`, `DELETE /api/rooms/{id}`, `GET /api/rooms/free?date=&startTime=&endTime=&attendees=`                                                                                                                                   |
| 예약        | `GET /api/reservations/me` 응답 `[{ id, roomName, date, startTime, endTime, attendees }]`, `POST /api/reservations` `{ roomId, date, startTime, endTime, attendees }`, `DELETE /api/reservations/{id}`                                                                                                             |
| 챗봇        | `GET /api/chat/messages` 응답 `[{ id, role: "user" \| "assistant", content }]`, `POST /api/chat` `{ question }`                                                                                                                                                                                                    |
| 규정 문서   | `GET /api/documents` 응답 `[{ id, title, category, uploadedOn }]`, `POST /api/documents`(`multipart/form-data`: `file`, `category`), `DELETE /api/documents/{id}`, `GET /api/documents/search?q=` 응답 `[{ documentTitle, text }]`                                                                                 |
| 날짜와 시간 | 날짜 `2026-12-22`, 시간 `10:00` 모양의 글자                                                                                                                                                                                                                                                                        |
| 오류        | 로그인 실패 401, 권한 없음 403, 없는 것 404, 겹침·중복·지울 수 없음 409, 남은 연차나 정원 초과 422                                                                                                                                                                                                                 |

부서장인지는 부서 목록의 `headEmail`이 내 이메일과 같은지로 판단한다. 쪽 번호는 1부터 센다.
