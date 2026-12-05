import { Controller, Get } from '@nestjs/common';
import { CommunitiesService } from '../communities/communities.service';

@Controller('api/memberships')
export class MembershipsController {
    constructor(private readonly communitiesService: CommunitiesService) {}

    @Get()
    findAll() {
        return this.communitiesService.findAllMemberships();
    }
}
