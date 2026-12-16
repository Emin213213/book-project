import {IsNotEmpty, IsString} from "class-validator";
import {ApiProperty} from "@nestjs/swagger";


export class ResetPasswordDto {

    @ApiProperty({description: 'The password reset token from the link in the email.'})
    @IsString()
    @IsNotEmpty({
        message: 'Введите корректный токен'
    })
    token: string;

    @ApiProperty({example: 'new-secret123'})
    @IsString()
    @IsNotEmpty()
    password: string;

    @ApiProperty({description: 'Must match password.', example: 'new-secret123'})
    @IsString()
    @IsNotEmpty()
    password_confirmation: string;

}
