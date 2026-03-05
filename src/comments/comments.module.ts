import { Module } from "@nestjs/common";
import { CommentsController } from "./comments.controller";
import { ReviewsModule } from "../reviews/reviews.module";

@Module({
  imports: [ReviewsModule],
  controllers: [CommentsController],
})
export class CommentsModule {}
