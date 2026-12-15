# 협업 규칙

자세한 설명은 [`docs/00_GitHub_초기설정_가이드.md`](docs/00_GitHub_초기설정_가이드.md) 8단계에 있습니다.

## 작업 방식
- **fork 방식**입니다. 각자 fork → 내 fork에 브랜치 push → 이 저장소 `main`으로 PR.
- `main`에는 직접 push할 수 없습니다. (보호 규칙)
- 브랜치 이름: `feature/<이슈번호>-<기능-이름>`, `fix/<이슈번호>-<내용>` 예) `feature/12-leave-request`

## 커밋과 PR 제목
```
타입(범위): 내용      ← 권장
타입: 내용            ← 범위 생략 허용
```
- 타입: `feat` `fix` `refactor` `docs` `test` `chore` `style`
- 범위: `be` `fe` `ai` `docs` `infra`
- 예) `feat(be): 휴가 신청 API 구현`, `fix(be): 다른 사용자 휴가 조회 시 403 반환`
- Squash merge라서 **PR 제목이 main의 커밋 메시지**가 됩니다. 형식이 틀리면 `pr-title` 검사가 실패하니 제목만 고치면 됩니다.
- 커밋 이력으로 개인 기여도를 확인합니다. 무엇을 했는지 알 수 있게 씁니다.

## PR
- 템플릿을 채웁니다. (변경 내용, 테스트 방법, 관련 이슈)
- `pr-title` 검사 통과 + 리뷰어 1명 승인 + 코멘트 모두 Resolve → **팀장님이 머지**합니다.
- 리뷰 요청에는 반나절 안에 응답합니다.

## 공통 파일
`pom.xml`, `application.properties`, `SecurityConfig`, `DataSourceConfig`, `ErrorCode`, `package.json`, 라우터, `docker-compose.yml`, `.env.example`은 **담당자 1명만** 고칩니다. 다른 사람은 먼저 공유하고 PR로 요청합니다.

## 보안
- `.env`는 커밋하지 않습니다. 새 변수는 `.env.example`에 이름만 추가합니다.
- API 키는 개인 DM으로만 전달합니다. GitHub에 올렸다면 **즉시 강사님께 알려 폐기·재발급**합니다.
- API 키, `.env` 내용, 비밀번호를 AI 도구에 붙여 넣지 않습니다.

## AI 코딩 도구
- 써도 되지만 **자기 커밋의 코드는 직접 설명할 수 있어야** 합니다.
- 버전 기준: Spring Boot 4, Spring Security 7, Spring AI 2.0, jjwt 0.12. 구버전 코드(`WebSecurityConfigurerAdapter`, jjwt 0.11 문법)를 걸러냅니다.

## 스탠드업
매일 15분: 어제 한 일 / 오늘 할 일 / 막힌 점
