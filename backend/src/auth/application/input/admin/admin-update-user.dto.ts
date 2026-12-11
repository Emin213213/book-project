import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

/** Максимальная длина email по RFC 5321. */
const MAX_EMAIL_LENGTH = 254;

export class AdminUpdateUserDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  public readonly firstName?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  public readonly lastName?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(MAX_EMAIL_LENGTH)
  public readonly email?: string;


}
