import {IsBoolean, IsNotEmpty, IsOptional, IsString} from "class-validator";


export class VerifyPhoneCodeDto {

  @IsString()
  @IsNotEmpty()
  public readonly phone: string;


  @IsString()
  @IsNotEmpty()
  public readonly  code:string

  @IsOptional()
  @IsBoolean()
  public readonly rememberMe?: boolean;

}
