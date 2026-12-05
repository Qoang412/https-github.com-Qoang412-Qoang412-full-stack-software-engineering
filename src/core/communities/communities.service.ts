import {
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Community } from './schemas/community.schema';
import { Membership } from './schemas/membership.schema';
import { CreateCommunityDto } from './dto/create-community.dto';

@Injectable()
export class CommunitiesService {
    constructor(
        @InjectModel(Community.name)
        private readonly communities: Model<Community>,

        @InjectModel(Membership.name)
        private readonly memberships: Model<Membership>,
    ) {}

    private slugify(name: string): string {
        return name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }

    async create(dto: CreateCommunityDto, userId: string) {
        try {
            const community = await this.communities.create({
                name: dto.name,
                description: dto.description,
                type: dto.type,
                createdBy: userId,
                slug: this.slugify(dto.name),
            });

            await this.memberships.create({
                user: userId,
                community: community._id,
                role: 'admin',
            });

            return community;
        } catch (error: any) {
            if (error.code === 11000) {
                throw new ConflictException(
                    'A community with this name already exists.',
                );
            }

            throw error;
        }
    }

    findAll(search?: string) {
        const filter = search
            ? { $text: { $search: search } }
            : {};

        return this.communities
            .find(filter)
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();
    }
async findAllMemberships() {
    return this.memberships
        .find()
        .populate('user')
        .populate('community')
        .sort({ createdAt: -1 })
        .lean();
}
    async findOne(id: string) {
        const community = await this.communities
            .findById(id)
            .lean();

        if (!community) {
            throw new NotFoundException('Community not found');
        }

        return community;
    }

    async join(communityId: string, userId: string) {
        await this.findOne(communityId);

        try {
            return await this.memberships.create({
                user: userId,
                community: communityId,
                role: 'member',
            });
        } catch (error: any) {
            if (error.code === 11000) {
                throw new ConflictException(
                    'You are already a member of this community.',
                );
            }

            throw error;
        }
    }
}
