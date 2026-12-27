import {IsNotEmpty, IsOptional, IsString, IsUUID} from 'class-validator';
import {ApiProperty, ApiPropertyOptional} from "@nestjs/swagger";


export class CreateCategoryDto {

    @ApiProperty({
        description: 'this is Book title',
        type:'string',
        nullable:false,
        default:'title'
    })

    @IsNotEmpty()
    @IsString()
    public title: string


    @ApiProperty({
        type:'string',
        nullable:false,
        default:'slug'
    })
    @IsString()
    @IsNotEmpty()
    public slug: string

    @ApiPropertyOptional({
        description: 'Parent category id. Omit it or pass null for a root category.',
        example: '550e8400-e29b-41d4-a716-446655440000',
        format: 'uuid',
        nullable: true,
        type: String,
    })
    @IsOptional()
    @IsUUID()
    public parentId?: string | null



}