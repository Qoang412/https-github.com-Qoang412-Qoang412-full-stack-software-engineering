import {
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, randomUUID, timingSafeEqual } from 'crypto';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) {}

    async register(input: RegisterDto) {
        const existingUser = await this.usersService.findByEmailForAuth(
            input.email,
        );

        if (existingUser) {
            throw new ConflictException('Email is already registered');
        }

        const passwordHash = await bcrypt.hash(input.password, 12);

        const { password, ...userInput } = input;

        const user = await this.usersService.createWithPassword(
            userInput,
            passwordHash,
        );

        const tokens = await this.generateTokens(
            user.id,
            user.email,
        );

        return {
            user: user.toJSON(),
            ...tokens,
        };
    }

    async login(input: LoginDto) {
        const user = await this.usersService.findByEmailForAuth(
            input.email,
        );

        if (!user || !user.passwordHash) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const passwordMatches = await bcrypt.compare(
            input.password,
            user.passwordHash,
        );

        if (!passwordMatches) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const tokens = await this.generateTokens(
            user.id,
            user.email,
        );

        return {
            user: user.toJSON(),
            ...tokens,
        };
    }

    async refresh(refreshToken: string) {
        try {
            const payload = await this.jwtService.verifyAsync<{
                sub: string;
                email: string;
            }>(refreshToken, {
                secret: this.configService.getOrThrow<string>(
                    'JWT_REFRESH_SECRET',
                ),
            });

            const user = await this.usersService.findByIdForAuth(
                payload.sub,
            );

            if (!user || !user.refreshTokenHash) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            const tokenMatches = this.refreshTokenMatches(
                refreshToken,
                user.refreshTokenHash,
            );

            if (!tokenMatches) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            return this.generateTokens(user.id, user.email);
        } catch {
            throw new UnauthorizedException('Invalid or expired refresh token');
        }
    }

    async logout(refreshToken: string) {
        try {
            const payload = await this.jwtService.verifyAsync<{
                sub: string;
            }>(refreshToken, {
                secret: this.configService.getOrThrow<string>(
                    'JWT_REFRESH_SECRET',
                ),
            });

            const user = await this.usersService.findByIdForAuth(
                payload.sub,
            );

            if (!user || !user.refreshTokenHash) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            const matches = this.refreshTokenMatches(
                refreshToken,
                user.refreshTokenHash,
            );

            if (!matches) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            await this.usersService.updateRefreshTokenHash(
                user.id,
                null,
            );

            return { message: 'Logged out successfully' };
        } catch {
            throw new UnauthorizedException('Invalid or expired refresh token');
        }
    }


    private refreshTokenMatches(
        refreshToken: string,
        storedHash: string,
    ): boolean {
        const tokenDigest = createHash('sha256')
            .update(refreshToken)
            .digest();

        const storedDigest = Buffer.from(storedHash, 'hex');

        return (
            storedDigest.length === tokenDigest.length &&
            timingSafeEqual(storedDigest, tokenDigest)
        );
    }
    private async generateTokens(userId: string, email: string) {
        const accessSecret =
            this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');

        const refreshSecret =
            this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');

        const accessToken = await this.jwtService.signAsync(
            { sub: userId, email },
            {
                secret: accessSecret,
                expiresIn: '15m',
            },
        );

        const refreshToken = await this.jwtService.signAsync(
            { sub: userId, jti: randomUUID() },
            {
                secret: refreshSecret,
                expiresIn: '7d',
            },
        );

        const refreshTokenHash = createHash('sha256')
            .update(refreshToken)
            .digest('hex');

        await this.usersService.updateRefreshTokenHash(
            userId,
            refreshTokenHash,
        );

        return {
            accessToken,
            refreshToken,
        };
    }
}

