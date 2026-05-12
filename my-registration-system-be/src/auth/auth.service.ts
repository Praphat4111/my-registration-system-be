import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from 'crypto';

interface TokenPayload {
  sub: string;
  role: 'admin' | 'registration';
  exp: number;
}

@Injectable()
export class AuthService {
  private readonly jwtSecret = process.env.JWT_SECRET || 'change-me';

  hashPassword(password: string) {
    const salt = randomBytes(16).toString('hex');
    const hash = pbkdf2Sync(password, salt, 120000, 32, 'sha256').toString(
      'hex',
    );
    return `pbkdf2_sha256$${salt}$${hash}`;
  }

  verifyPassword(password: string, storedHash: string) {
    const [, salt, hash] = storedHash.split('$');
    if (!salt || !hash) {
      return false;
    }
    const candidate = pbkdf2Sync(password, salt, 120000, 32, 'sha256');
    const expected = Buffer.from(hash, 'hex');
    return (
      candidate.length === expected.length &&
      timingSafeEqual(candidate, expected)
    );
  }

  signToken(sub: string, role: TokenPayload['role'], ttlSeconds = 3600) {
    const payload: TokenPayload = {
      sub,
      role,
      exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    };
    const header = this.encode({ alg: 'HS256', typ: 'JWT' });
    const body = this.encode(payload);
    const signature = this.sign(`${header}.${body}`);
    return `${header}.${body}.${signature}`;
  }

  verifyToken(token: string, role: TokenPayload['role']) {
    const [header, body, signature] = token.split('.');
    if (!header || !body || !signature) {
      throw new UnauthorizedException('Invalid token');
    }
    const expected = this.sign(`${header}.${body}`);
    if (!this.safeCompare(signature, expected)) {
      throw new UnauthorizedException('Invalid token');
    }
    const payload = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8'),
    ) as TokenPayload;
    if (payload.role !== role || payload.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Invalid token');
    }
    return payload;
  }

  extractBearer(authorization?: string) {
    const [scheme, token] = (authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Bearer token required');
    }
    return token;
  }

  private encode(value: unknown) {
    return Buffer.from(JSON.stringify(value)).toString('base64url');
  }

  private sign(value: string) {
    return createHmac('sha256', this.jwtSecret)
      .update(value)
      .digest('base64url');
  }

  private safeCompare(left: string, right: string) {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);
    return (
      leftBuffer.length === rightBuffer.length &&
      timingSafeEqual(leftBuffer, rightBuffer)
    );
  }
}
