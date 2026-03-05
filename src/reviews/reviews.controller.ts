import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ReviewsService } from "./reviews.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { CreateCommentDto } from "../comments/dto/create-comment.dto";

@Controller("reviews")
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  listReviews() {
    return this.reviewsService.listReviews();
  }

  @Get(":slug")
  getReview(@Param("slug") slug: string) {
    return this.reviewsService.getReviewBySlug(slug);
  }

  @Post()
  createReview(@Body() dto: CreateReviewDto) {
    return this.reviewsService.createReview(dto);
  }

  @Post(":slug/comments")
  createComment(@Param("slug") slug: string, @Body() dto: CreateCommentDto) {
    return this.reviewsService.addCommentToReview(slug, dto);
  }
}
