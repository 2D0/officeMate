import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { List, ListItem } from "@/components/ui/List";

test("항목은 제목과 설명을 보이고 오른쪽 내용이 없으면 그 칸을 만들지 않는다", () => {
  const html = renderToStaticMarkup(
    <List>
      <ListItem title="개발팀" note="직원 2명">
        {false}
      </ListItem>
    </List>,
  );

  expect(html).toContain(">개발팀</p>");
  expect(html).toContain(">직원 2명</p>");
  expect(html.match(/<div/g)).toHaveLength(1);
});

test("오른쪽 내용이 있으면 제목 옆에 둔다", () => {
  const html = renderToStaticMarkup(
    <ListItem title="개발팀">
      <button type="button">수정</button>
    </ListItem>,
  );

  expect(html.match(/<div/g)).toHaveLength(2);
  expect(html).toContain(">수정</button>");
});
