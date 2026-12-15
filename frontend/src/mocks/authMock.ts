import type { AuthApi } from "@/api/authApi";
import { HttpError } from "@/api/http";
import type { User } from "@/schemas/authSchema";
import { useAuthStore } from "@/store/authStore";

interface MockAccount extends User {
  password: string;
}

const MOCK_PASSWORD = "1234";

const TOKEN_PREFIX = "mock:";

export const MOCK_EMPLOYEE = { email: "user@officemate.test", name: "김직원", roles: ["ROLE_USER"], password: MOCK_PASSWORD } satisfies MockAccount;

export const MOCK_LEAD = { email: "lead@officemate.test", name: "최팀장", roles: ["ROLE_USER"], password: MOCK_PASSWORD } satisfies MockAccount;

export const MOCK_ADMIN = {
  email: "admin@officemate.test",
  name: "박관리",
  roles: ["ROLE_USER", "ROLE_ADMIN"],
  password: MOCK_PASSWORD,
} satisfies MockAccount;

export const MOCK_ACCOUNTS = [MOCK_EMPLOYEE, MOCK_LEAD, MOCK_ADMIN];

export function mockTokenOf(email: string) {
  return `${TOKEN_PREFIX}${email}`;
}

export function mockSignIn(email: string) {
  useAuthStore.setState({ token: mockTokenOf(email), user: undefined });
}

export function mockEmailOfToken() {
  const { token } = useAuthStore.getState();
  if (token === undefined || !token.startsWith(TOKEN_PREFIX)) throw new HttpError(401);
  return token.slice(TOKEN_PREFIX.length);
}

export function createAuthMock() {
  const accounts = new Array<MockAccount>();
  for (const account of MOCK_ACCOUNTS) accounts.push({ email: account.email, name: account.name, roles: account.roles, password: account.password });
  const signedInAccount = () => {
    const token = useAuthStore.getState().token;
    const account = accounts.find((one) => mockTokenOf(one.email) === token);
    if (account === undefined) throw new HttpError(401);
    return account;
  };
  return {
    async signIn({ email, password }) {
      const account = accounts.find((one) => one.email === email && one.password === password);
      if (account === undefined) throw new HttpError(401);
      return { accessToken: mockTokenOf(account.email), email: account.email, name: account.name, roles: account.roles };
    },
    async signUp({ name, email, password }) {
      if (accounts.some((one) => one.email === email)) throw new HttpError(409);
      accounts.push({ email, name, password, roles: ["ROLE_USER"] });
    },
    async me() {
      const account = signedInAccount();
      return { email: account.email, name: account.name, roles: account.roles };
    },
    async updateMe({ name }) {
      const account = signedInAccount();
      account.name = name;
      return { email: account.email, name: account.name, roles: account.roles };
    },
  } satisfies AuthApi;
}
