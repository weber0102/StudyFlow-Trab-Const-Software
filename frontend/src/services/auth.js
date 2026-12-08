const accountKey = "studyflow-demo-account";
const sessionKey = "studyflow-demo-session";
const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || null;
  } catch {
    return null;
  }
};
export const readSession = () => {
  const session = read(sessionKey);
  return typeof session?.name === "string" && typeof session?.email === "string"
    ? session
    : null;
};
const digest = async (password) => {
  if (!globalThis.crypto?.subtle)
    throw new Error("Criptografia indisponível. Use localhost ou HTTPS.");
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(password),
  );
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};
const sessionFor = ({ name, email }) => {
  const session = { name, email };
  localStorage.setItem(sessionKey, JSON.stringify(session));
  return session;
};
export const login = async ({ email, password }) => {
  const account = read(accountKey);
  if (!account || account.email !== email.trim().toLocaleLowerCase())
    throw new Error(
      "Não encontramos uma conta com este e-mail neste navegador.",
    );
  if (account.passwordHash !== (await digest(password)))
    throw new Error("Senha incorreta. Tente novamente.");
  return sessionFor(account);
};
export const register = async ({ name, email, password, confirmation }) => {
  name = name.trim().replace(/\s+/g, " ");
  email = email.trim().toLocaleLowerCase();
  if (!name || name.length > 50)
    throw new Error("Informe um nome com até 50 caracteres.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error("Digite um e-mail válido.");
  if (password.length < 6)
    throw new Error("Use uma senha com pelo menos 6 caracteres.");
  if (password !== confirmation)
    throw new Error("A confirmação de senha não confere.");
  const previous = read(accountKey);
  if (previous && previous.email !== email)
    throw new Error(
      "Este navegador já possui uma conta demonstrativa. Entre com o e-mail cadastrado.",
    );
  const account = { name, email, passwordHash: await digest(password) };
  localStorage.setItem(accountKey, JSON.stringify(account));
  return sessionFor(account);
};
export const logout = () => localStorage.removeItem(sessionKey);
