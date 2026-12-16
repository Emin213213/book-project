import {IsEmail, IsNotEmpty, IsString, MinLength} from "class-validator";
import {Email} from "@/auth/domain/value-objects/email.vo";
import {Transform} from "class-transformer";
import {ApiProperty} from "@nestjs/swagger";


export class CreateUserDto {

    @IsString()
    @ApiProperty({example: 'Taras'})
    @IsNotEmpty({
        message: 'Имя должно быть строкой'
    })
    firstName: string;

    @IsString()
    @ApiProperty({example: 'Shevchenko'})
    @IsNotEmpty({
        message: 'Фамилия должна быть строкой'
    })
    lastName: string;



    @IsNotEmpty({
        message: 'Введите корректный email'
    })
    @ApiProperty({type: String, format: 'email', example: 'reader@example.com'})
    @Transform(({value}) => new Email(value))
    email: Email;


    @MinLength(6)
    @ApiProperty({minLength: 6, example: 'secret123'})
    @IsNotEmpty({
        message: 'Пароль должен содержать не менее 6 символов'
    })
    public password: string;
}