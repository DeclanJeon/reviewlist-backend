import { Body, Controller, Param, Post } from "@nestjs/common";
import { ReviewsService } from "../reviews/reviews.service";
import { CreateCommentDto } from "./dto/create-comment.dto";

@Controller("comments")
export class CommentsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post(":commentId/replies")
  createReply(
    @Param("commentId") commentId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.reviewsService.addReplyToComment(commentId, dto);
  }
}
