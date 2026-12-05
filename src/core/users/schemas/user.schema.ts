import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ _id: false })
export class UserProfile {
    @Prop({ trim: true })
    bio?: string;

    @Prop({ trim: true })
    location?: string;

    @Prop({ trim: true })
    website?: string;
}

export const UserProfileSchema =
    SchemaFactory.createForClass(UserProfile);

@Schema({ timestamps: true })
export class User {
    @Prop({ required: true, trim: true })
    name: string;

    @Prop({
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    })
    email: string;

    @Prop({
        required: true,
        select: false,
    })
    passwordHash: string;

    @Prop({
        type: String,
        select: false,
        default: null,
    })
    refreshTokenHash?: string | null;

    @Prop({
        type: UserProfileSchema,
        default: {},
    })
    profile: UserProfile;

    @Prop({ type: [String], default: [] })
    skills: string[];
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.set('toJSON', {
    transform: (_document, returnedObject) => {
        Reflect.deleteProperty(returnedObject, 'passwordHash');
        delete returnedObject.refreshTokenHash;
        return returnedObject;
    },
});
