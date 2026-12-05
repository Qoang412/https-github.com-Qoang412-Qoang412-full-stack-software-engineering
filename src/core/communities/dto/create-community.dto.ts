import {
    IsIn,
    IsMongoId,
    IsNotEmpty,
    IsString,
} from 'class-validator';

export class CreateCommunityDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsString()
    @IsIn(['estate', 'school', 'cooperative', 'other'])
    type: string;

    @IsMongoId()
    createdBy: string;
}
