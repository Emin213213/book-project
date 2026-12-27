import {ApiProperty} from "@nestjs/swagger";
import {IsNotEmpty, IsString} from "class-validator";

export class RequestPhoneChangeDto {


    @ApiProperty({ example: "+380501234567" })
    @IsString()
    @IsNotEmpty()
    public readonly phone: string;
}