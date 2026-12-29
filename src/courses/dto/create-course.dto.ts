import {
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsInt,
  Min,
  IsOptional,
  IsBoolean,
} from 'class-validator';

export class CreateCourseDto {
  @IsString() @IsNotEmpty() @MinLength(3) @MaxLength(120) title: string;
  @IsString() @IsNotEmpty() @MinLength(10) description: string;
  @IsInt() @Min(0) price: number;
  @IsOptional() @IsBoolean() published?: boolean;
}
