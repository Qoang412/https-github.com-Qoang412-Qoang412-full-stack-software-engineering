import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Membership {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Community', required: true })
    community: Types.ObjectId;

    @Prop({
        enum: ['member', 'moderator', 'admin'],
        default: 'member',
    })
    role: string;
}

export const MembershipSchema =
    SchemaFactory.createForClass(Membership);

MembershipSchema.index(
    { user: 1, community: 1 },
    { unique: true },
);
