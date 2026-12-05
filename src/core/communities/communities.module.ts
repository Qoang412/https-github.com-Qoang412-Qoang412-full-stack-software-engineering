import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CommunitiesController } from './communities.controller';
import { CommunitiesService } from './communities.service';
import { MembershipsController } from '../memberships/memberships.controller';

import {
    Community,
    CommunitySchema,
} from './schemas/community.schema';

import {
    Membership,
    MembershipSchema,
} from './schemas/membership.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Community.name, schema: CommunitySchema },
            { name: Membership.name, schema: MembershipSchema },
        ]),
    ],
    controllers: [CommunitiesController, MembershipsController],
    providers: [CommunitiesService],
    exports: [CommunitiesService],
})
export class CommunitiesModule {}

