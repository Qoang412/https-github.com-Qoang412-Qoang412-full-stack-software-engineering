import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User.name)
        private readonly userModel: Model<UserDocument>,
    ) {}

    async create(input: CreateUserDto): Promise<UserDocument> {
        const user = new this.userModel(input);
        return user.save();
    }

    async createWithPassword(
        input: CreateUserDto,
        passwordHash: string,
    ): Promise<UserDocument> {
        const user = new this.userModel({
            ...input,
            passwordHash,
        });
        return user.save();
    }

    async findByEmailForAuth(email: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({ email: email.toLowerCase() })
            .select('+passwordHash +refreshTokenHash')
            .exec();
    }

    async findByIdForAuth(id: string): Promise<UserDocument | null> {
        return this.userModel
            .findById(id)
            .select('+passwordHash +refreshTokenHash')
            .exec();
    }

    async updateRefreshTokenHash(
        id: string,
        refreshTokenHash: string | null,
    ): Promise<void> {
        await this.userModel.findByIdAndUpdate(
            id,
            { refreshTokenHash },
            { new: true },
        ).exec();
    }

    async findOne(id: string): Promise<UserDocument> {
        const user = await this.userModel.findById(id).exec();

        if (!user) {
            throw new NotFoundException(`User ${id} not found`);
        }

        return user;
    }

    async findAll(): Promise<UserDocument[]> {
        return this.userModel.find().exec();
    }
}
