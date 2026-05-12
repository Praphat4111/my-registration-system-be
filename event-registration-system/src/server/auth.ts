import { createHmac, randomBytes, timingSafeEqual, pbkdf2Sync } from "crypto";

type TokenPayload = {
  exp: number;
  registrationId?: string;
  scope: "admin" | "registration";
};

const PASSWORD_ITERATIONS = 120000;
const PASSWORD_KEY_LENGTH = 32;
const PASSWORD_DIGEST = "sha256";

function secret() {
  return process.env.JWT_SECRET || "local-dev-secret";
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  const hash = pbkdf2Sync(
    password,
    salt,
    PASSWORD_ITERATIONS,
    PASSWORD_KEY_LENGTH,
    PASSWORD_DIGEST,
  ).toString("base64url");

  return `pbkdf2$${PASSWORD_ITERATIONS}$${salt}$${hash}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [scheme, iterations, salt, hash] = storedHash.split("$");

  if (scheme !== "pbkdf2" || !iterations || !salt || !hash) {
    return false;
  }

  const nextHash = pbkdf2Sync(
    password,
    salt,
    Number(iterations),
    PASSWORD_KEY_LENGTH,
    PASSWORD_DIGEST,
  );
  const stored = Buffer.from(hash, "base64url");

  return stored.length === nextHash.length && timingSafeEqual(stored, nextHash);
}

export function createToken(payload: Omit<TokenPayload, "exp">, ttlSeconds: number) {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const signature = sign(body);

  return `${body}.${signature}`;
}

export function verifyToken(token: string, expectedScope: TokenPayload["scope"]) {
  const [body, signature] = token.split(".");

  if (!body || !signature || sign(body) !== signature) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as TokenPayload;
    if (payload.scope !== expectedScope || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function readBearerToken(request: Request) {
  const header = request.headers.get("authorization") || "";
  const [scheme, token] = header.split(" ");
  return scheme?.toLowerCase() === "bearer" ? token : "";
}

function sign(body: string) {
  return createHmac("sha256", secret()).update(body).digest("base64url");
}

