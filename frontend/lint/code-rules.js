const tripleSlashReference = /^\/\s*<reference\s/;
const typeScriptDirective = /^\s*@ts-(expect-error|ignore|nocheck|check)\b/;
const lintDirective = /^\s*(oxlint|eslint)-(disable|enable)\b/;
const editorTypeAnnotation = /^\*\s*@type\s/;
const toolLinePatterns = [tripleSlashReference, typeScriptDirective, lintDirective, editorTypeAnnotation];

function isReadByTool(comment) {
  return comment.type === "Shebang" || toolLinePatterns.some((pattern) => pattern.test(comment.value));
}

function rule(message, visit) {
  return { create: (context) => visit((node) => context.report({ node, message }), context.sourceCode) };
}

function isZodNamespaceImport({ specifiers }) {
  const [only] = specifiers;
  return specifiers.length === 1 && only.type === "ImportNamespaceSpecifier" && only.local.name === "z";
}

function visitFunctionsWithBody(report) {
  const checkReturnType = ({ returnType }) => {
    if (returnType && returnType.typeAnnotation.type !== "TSTypePredicate") report(returnType);
  };
  return { FunctionDeclaration: checkReturnType, FunctionExpression: checkReturnType, ArrowFunctionExpression: checkReturnType };
}

export default {
  meta: { name: "code" },
  rules: {
    "no-comments": rule("주석을 쓰지 않는다. 뜻은 이름, 타입, 테스트로 옮긴다. 도구가 읽는 줄은 남긴다.", (report, sourceCode) => ({
      Program() {
        for (const comment of sourceCode.getAllComments()) if (!isReadByTool(comment)) report(comment);
      },
    })),
    "no-return-type": rule("함수의 반환 타입을 쓰지 않는다. 타입에 맞는지는 return 식에 satisfies를 붙여 확인한다.", visitFunctionsWithBody),
    "no-initialized-variable-type": rule("초깃값이 있는 변수의 타입을 쓰지 않는다. 타입에 맞는지는 satisfies로 확인한다.", (report) => ({
      VariableDeclarator({ id, init }) {
        if (init && id.typeAnnotation) report(id.typeAnnotation);
      },
    })),
    "no-intersection-type": rule("교차 타입(A & B)을 쓰지 않는다. interface가 합칠 타입을 extends 한다.", (report) => ({
      TSIntersectionType: report,
    })),
    "zod-namespace-import": rule('zod는 import * as z from "zod"로 가져온다.', (report) => ({
      ImportDeclaration(declaration) {
        if (declaration.source.value === "zod" && !isZodNamespaceImport(declaration)) report(declaration);
      },
    })),
  },
};
