import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class CreateCommentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  authorName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  content!: string;
}
