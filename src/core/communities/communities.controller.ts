
import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';

import { CommunitiesService } from './communities.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface AuthenticatedRequest {
    user: {
        userId: string;
        email: string;
    };
}

@Controller('api/communities')
export class CommunitiesController {
    constructor(
        private readonly communitiesService: CommunitiesService,
    ) {}

    @Get()
    findAll(@Query('search') search?: string) {
        return this.communitiesService.findAll(search);
    }

    @Get(':id')
    findOne(
        @Param('id', ParseObjectIdPipe) id: string,
    ) {
        return this.communitiesService.findOne(id);
    }

    @UseGuards(JwtAuthGuard)
    @Post()
    create(
        @Body() dto: CreateCommunityDto,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.communitiesService.create(
            dto, request.user.userId,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Post(':id/members')
    join(
        @Param('id', ParseObjectIdPipe) id: string,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.communitiesService.join(
            id,
            request.user.userId,
        );
    }
}
