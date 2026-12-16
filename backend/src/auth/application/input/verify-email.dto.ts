import {IsNotEmpty, IsString} from "class-validator";
import {ApiProperty} from "@nestjs/swagger";


export  class VerifyEmailDto {


    @ApiProperty({description: 'The token from the link in the email.'})
    @IsString()
    @IsNotEmpty()
    token:string

}