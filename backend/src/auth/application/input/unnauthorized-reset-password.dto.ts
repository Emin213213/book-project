import {IsNotEmpty} from "class-validator";
import {ApiProperty} from "@nestjs/swagger";


    export class UnnauthorizedResetPasswordDto {

    @ApiProperty({description: 'The password reset token from the link in the email.'})
    @IsNotEmpty({
        message: 'Введите корректный токен'
    })
    token:string;

}