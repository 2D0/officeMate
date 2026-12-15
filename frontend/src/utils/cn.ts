import { createCn } from "cn/config";

import { THEME_NAMES } from "@/styles/themeNames";

export const cn = createCn({
  extend: {
    theme: {
      color: [...THEME_NAMES.color],
      text: [...THEME_NAMES.text],
      spacing: [...THEME_NAMES.spacing],
      radius: [...THEME_NAMES.radius],
      blur: [...THEME_NAMES.blur],
      container: [...THEME_NAMES.container],
    },
  },
});
