import {User} from '../../../../domain/entities/user.entity';
import {ApiProperty} from "@nestjs/swagger";

export class UserResource {
    @ApiProperty({format: 'uuid', example: '11111111-1111-4111-8111-111111111111'})
    id: string;

    @ApiProperty({type: String, nullable: true, example: 'Taras'})
    firstName: string | null;

    @ApiProperty({type: String, nullable: true, example: 'Shevchenko'})
    lastName: string | null;

    @ApiProperty({format: 'email', example: 'reader@example.com'})
    email: string;

    @ApiProperty({type: String, nullable: true, example: '+380501234567'})
    phone: string | null;

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;

    static make(user: User): UserResource {
        const resource = new UserResource();
        resource.id = user.id;
        resource.firstName = user?.firstName;
        resource.lastName = user?.lastName;
        resource.email = user.email.value;
        resource.phone = user.phone;
        resource.createdAt = user.createdAt;
        resource.updatedAt = user.updatedAt;


        return resource;
    }

    // static collection(users: User[]): UserResource[] {
    //
    //     return users.map((user: User) => UserResource.make(user));
    // }



}
