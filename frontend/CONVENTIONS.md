# 프론트엔드 구조와 규칙

`frontend/`의 코드를 읽거나 고치는 사람과 AI가 먼저 읽는 문서다. 실행 방법, 더미 계정, 화면 목록, 백엔드와 맞출 API는 [README.md](README.md)에 있다.

## 한눈에

- 폴더는 팀 가이드(`docs/00_GitHub_초기설정_가이드.md` 6-1)의 `src/` 아래 `api`, `components`, `pages`, `store`를 따른다.
- 화면 하나는 `src/pages/`의 파일 하나다. 그 파일에 화면이 열릴 때 읽는 함수(`loader`), 폼을 받는 함수(`action`), 그리는 컴포넌트가 함께 있다.
- 화면은 `src/components/`의 부품만으로 짠다. 화면 파일 안에 새 모양(class)을 만들지 않는다.
- 커밋하기 전에 `pnpm run verify`를 통과시킨다. 린트, 포맷 검사, 타입 검사, 테스트, 빌드를 차례로 돌린다.

## 폴더

```text
frontend/
├── index.html
├── package.json, vite.config.ts, vitest.config.ts, tsconfig.json
├── .oxlintrc.json, .oxfmtrc.json     린트와 포맷 설정
├── lint/                             이 프로젝트의 린트 규칙과 그 테스트
├── public/
└── src/
    ├── main.tsx                      시작점
    ├── router.ts                     주소 표: 주소, 화면, loader, action
    ├── pages/                        화면. 화면 하나에 파일 하나
    ├── components/
    │   ├── ui/                       기본 부품: 버튼, 입력 칸, 목록, 되묻기 ...
    │   └── layout/                   화면 틀, 아래 탭 줄, 불러오는 중, 오류 화면
    ├── api/                          서버 호출. 기능마다 파일 하나
    ├── mocks/                        서버 없이 쓰는 더미. api와 같은 모양
    ├── schemas/                      주고받는 값의 모양(zod)과 그 타입
    ├── store/                        전역 상태. 로그인 상태(authStore)
    ├── constants/                    화면 글(messages), 주소(paths), 탭(tabs)
    ├── styles/                       색·간격·글자 토큰(index.css)
    └── utils/                        공용 함수
```

팀 가이드의 `hooks/`는 여러 화면이 같이 쓰는 훅이 생기면 `src/hooks/`로 만든다. 지금은 없다.

| 찾는 것                   | 있는 곳                                   |
| ------------------------- | ----------------------------------------- |
| 어떤 주소가 어떤 화면인지 | `src/router.ts`, `src/constants/paths.ts` |
| 화면에 보이는 글          | `src/constants/messages.ts`               |
| 서버 주소와 요청 모양     | `src/api/<기능>Api.ts`                    |
| 서버가 주는 값의 모양     | `src/schemas/<기능>Schema.ts`             |
| 더미 데이터와 더미의 규칙 | `src/mocks/<기능>Mock.ts`                 |
| 로그인한 사람, 토큰       | `src/store/authStore.ts`                  |
| 로그인·관리자 검사        | `src/utils/auth.ts`                       |
| 색, 간격, 글자 크기       | `src/styles/index.css`의 `@theme`         |

기능 이름은 `auth`, `leave`, `rooms`, `people`, `chat`, `documents` 여섯 개다.

## 이름

| 대상                  | 규칙                                         | 예                                                              |
| --------------------- | -------------------------------------------- | --------------------------------------------------------------- |
| 컴포넌트 파일         | PascalCase. 파일 이름과 컴포넌트 이름이 같다 | `Button.tsx`, `LeavePage.tsx`                                   |
| 그 밖의 파일          | camelCase. 폴더의 역할을 뒤에 붙인다         | `leaveApi.ts`, `leaveMock.ts`, `leaveSchema.ts`, `authStore.ts` |
| 테스트                | 대상 파일 옆에 `.test`를 붙인다              | `Button.test.tsx`, `leaveMock.test.ts`                          |
| 화면                  | `<이름>Page`                                 | `RoomReservePage`                                               |
| 화면의 loader, action | 화면 이름을 소문자로 시작해 붙인다           | `roomReserveLoader`, `roomReserveAction`                        |
| zod 스키마            | `<이름>Schema`, 타입은 `z.infer`로           | `leaveSchema`, `type Leave`                                     |
| 상수                  | 대문자와 `_`                                 | `PATHS`, `LEAVE_KINDS`                                          |
| 참·거짓 값            | `is`, `has`, `can`으로 시작                  | `isMock`, `hasJoined`, `canManage`                              |

내보내기는 이름 붙인 내보내기(`export function`)만 쓴다. `export default`는 쓰지 않는다.

## 데이터가 흐르는 길

```text
주소가 열림 → router.ts → 화면의 loader → api → (서버 또는 mocks) → 화면이 useLoaderData로 받음
폼을 보냄   → 화면의 action → zod로 검사 → api → 성공: redirect나 null, 실패: 화면에 보일 글
```

- **loader**: 맨 먼저 `requireUser()`(로그인 필요)나 `requireAdmin()`(관리자만)을 부른다. 통과하지 못하면 로그인 화면이나 첫 탭으로 보낸다. 주소의 검색 값은 `searchOf(request)`로 읽어 스키마로 검사한다.
- **action**: 폼의 값은 `fieldsOf(request)`로 읽어 스키마로 검사한다. 서버 호출이 실패하면 `problemOf(...)`가 상태 코드에 맞는 글을 돌려준다. 화면은 `useActionData`가 글자면 `Alert`로 보인다.
- **api**: `import { api } from "@/api"`로 쓴다(`api.leave.mine(1)`). `VITE_API_BASE_URL`이 있으면 서버를, 없으면 더미를 고른다(`src/api/index.ts`). 화면은 어느 쪽인지 모른다.
- **http**: 서버 요청은 `src/api/http.ts`의 `requestJson`, `requestNothing`만 쓴다. 토큰을 붙이고, 답을 스키마로 검사하고, 실패하면 상태 코드를 담은 `HttpError`를 던진다.
- **로그인 상태**: Zustand store(`useAuthStore`)에 토큰과 로그인한 사람이 있다. 토큰만 `localStorage`에 남긴다. loader와 action에서는 `useAuthStore.getState()`, 컴포넌트에서는 `useAuthStore((state) => state.user)`로 읽는다.
- 서버에서 온 목록은 store에 넣지 않는다. loader가 주소가 열릴 때마다 다시 읽는다.

## 화면을 더하는 순서

1. `src/schemas/<기능>Schema.ts`에 주고받는 값의 모양을 적는다.
2. `src/api/<기능>Api.ts`에 서버 호출을 더하고, `src/mocks/<기능>Mock.ts`에 같은 이름의 더미를 더한다. 모양이 다르면 타입 검사가 실패한다.
3. `src/constants/paths.ts`의 `PATHS`에 주소를, `src/constants/messages.ts`에 화면 글을 더한다.
4. `src/pages/<이름>Page.tsx`를 만든다. 위에서부터 loader, action, 컴포넌트 순서로 쓴다. 가까운 화면을 베껴 시작한다(목록은 `RoomsManagePage.tsx`, 수정 폼은 `RoomEditPage.tsx`, 검색은 `PeoplePage.tsx`).
5. `src/router.ts`에 한 줄을 더한다.
6. 규칙(겹침, 권한 등)이 있으면 더미나 action의 테스트를 옆에 쓴다.
7. `pnpm run verify`를 통과시킨다.

백엔드 API가 정해져 주소나 값의 모양이 바뀌면 2번의 `Api` 파일과 1번의 `Schema` 파일만 고친다. 백엔드가 다 붙으면 `src/mocks/`와 `src/api/index.ts`의 고르는 줄을 지운다.

## 부품

화면은 아래 부품만 쓴다. 필요한 모양이 없으면 `components/ui/`에 부품을 더하거나 있는 부품에 `tone`을 더한다. 기능 하나만 쓰는 컴포넌트를 따로 만들지 않는다.

| 부품                 | 파일                  | 쓰는 곳                                                                           |
| -------------------- | --------------------- | --------------------------------------------------------------------------------- |
| 화면 틀              | `layout/Screen.tsx`   | `Screen`, `ScreenTitle`, `ScreenNote`, `ScreenForm`                               |
| 버튼, 버튼 모양 링크 | `ui/Button.tsx`       | `tone`은 `plain`, `tinted`, `solid`. 화면에서 앞세울 일 하나만 `solid`나 `tinted` |
| 입력 칸              | `ui/TextField.tsx`    | 라벨이 붙은 한 줄 입력. 날짜, 시간, 숫자, 파일도 `type`으로                       |
| 선택 상자            | `ui/Select.tsx`       | `items`에 `{ value, label }` 목록                                                 |
| 목록                 | `ui/List.tsx`         | `List` 안에 `ListItem`. 오른쪽에 둘 뱃지나 버튼은 안에 넣는다                     |
| 되묻기               | `ui/Confirm.tsx`      | 지우기, 취소, 승인 전에 한 번 묻기. `values`의 값을 폼으로 보낸다                 |
| 숨은 값              | `ui/HiddenFields.tsx` | 한 화면에 폼이 둘 이상일 때 `intent`로 구분                                       |
| 쪽 번호              | `ui/Pagination.tsx`   | 이전, 다음과 "1 / 3"                                                              |
| 탭                   | `ui/Tabs.tsx`         | 한 화면 안에서 내용 바꿔 보기                                                     |
| 뱃지                 | `ui/Badge.tsx`        | 상태나 역할. `tone`은 `plain`, `brand`, `wait`, `ok`, `danger`                    |
| 알림                 | `ui/Alert.tsx`        | 안내와 오류. `tone`은 `plain`, `ok`, `wait`, `danger`                             |
| 빈 상태              | `ui/EmptyState.tsx`   | 목록이 비었을 때                                                                  |
| 시트                 | `ui/Sheet.tsx`        | 화면 아래에서 올라오는 창                                                         |
| 말풍선               | `ui/Bubble.tsx`       | 대화. `side`는 `mine`, `theirs`                                                   |

선택 상자, 탭, 시트, 입력 칸은 [Base UI](https://base-ui.com) 위에 만들어 키보드와 화면 낭독기로도 쓸 수 있다.

## 코드 규칙

린트(`pnpm run lint`)와 테스트가 아래를 검사한다. 어기면 `verify`가 실패한다.

| 규칙                                                                                                                               | 이유                                                           | 검사                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------- |
| 다른 파일은 `@/...`로 가져온다. `./`, `../`를 쓰지 않는다                                                                          | 파일을 옮겨도 경로가 깨지지 않는다                             | `no-restricted-imports`                                    |
| 타입 단언(`as`, `!`)과 `any`를 쓰지 않는다. `as const`는 쓴다                                                                      | 타입 검사를 끄는 코드를 막는다                                 | `typescript/*`                                             |
| 서버의 답, 환경 변수, `localStorage`, 폼과 주소의 값은 zod로 검사하고 타입은 `z.infer`로 얻는다                                    | 바깥에서 온 값은 모양을 믿을 수 없다                           | 리뷰                                                       |
| 함수의 반환 타입과 초깃값이 있는 변수의 타입을 적지 않는다. 모양을 맞춰야 하면 `satisfies`                                         | TypeScript가 추론한다. 적은 타입과 실제가 어긋나는 일을 막는다 | `code/no-return-type`, `code/no-initialized-variable-type` |
| 주석을 쓰지 않는다                                                                                                                 | 뜻은 이름, 타입, 테스트에 담는다                               | `code/no-comments`                                         |
| 함수의 인자는 3개까지, 삼항 연산자를 겹치지 않는다                                                                                 | 읽기 쉽게                                                      | `max-params`, `no-nested-ternary`                          |
| 화면에 보이는 글은 `.tsx`에 직접 쓰지 않고 `constants/messages.ts`에 둔다                                                          | 글을 한 곳에서 고친다                                          | `messages.test.ts`                                         |
| 색과 크기는 `styles/index.css`의 토큰 이름만 쓴다. `bg-[#fff]` 같은 임의 값, `dark:`, `outline-none`, 인라인 `style`을 쓰지 않는다 | 화면마다 모양이 달라지지 않게                                  | `ui/token-classes`, `tokens.test.ts`                       |
| 린트와 포맷은 Oxlint, Oxfmt만 쓴다. import 순서는 `pnpm run format`이 맞춘다                                                       | 도구를 하나로                                                  | `format:check`                                             |

토큰 이름을 더하면 `src/styles/index.css`의 `@theme`와 `src/styles/themeNames.ts` 두 곳에 적는다. 다크 모드는 토큰이 스스로 바뀌므로 화면에서 따로 처리하지 않는다.

## 테스트

- Vitest를 쓴다. 테스트 이름은 지키려는 약속을 한국어 문장으로 적는다.
- 규칙이 있는 곳에 쓴다: 더미의 규칙(`mocks/`), 스키마의 검사(`schemas/`), 화면의 loader와 action(`pages/`), 주소와 권한(`router.test.ts`), 부품의 모양(`components/`).
- 더미로 로그인한 상태는 `mockSignIn(MOCK_EMPLOYEE.email)`로 만들고, 테스트가 끝나면 `useAuthStore.getState().signOut()`으로 지운다.

## 하지 않는 것

- `.env` 파일과 키를 커밋하지 않는다. `VITE_`로 시작하는 값은 빌드한 파일에 그대로 들어가므로 비밀 값을 넣지 않는다.
- 프론트에서 LLM API를 직접 부르지 않는다. 챗봇도 백엔드 API를 거친다.
- `useEffect` 안에서 서버를 부르지 않는다. 읽기는 loader, 쓰기는 action에서 한다.
- 화면 파일에서 `fetch`를 직접 쓰지 않는다. `api`를 거친다.
