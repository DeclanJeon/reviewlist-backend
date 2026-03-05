import { Transform } from "class-transformer";
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  MaxLength,
} from "class-validator";

export class CreateReviewDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  summary?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  authorName!: string;

  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50000)
  contentHtml!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string;
}
