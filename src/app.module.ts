import { Module } from "@nestjs/common";
import { ReviewsModule } from "./reviews/reviews.module";
import { CommentsModule } from "./comments/comments.module";
import { UploadsModule } from "./uploads/uploads.module";
import { SupabaseModule } from "./supabase/supabase.module";

@Module({
  imports: [SupabaseModule, ReviewsModule, CommentsModule, UploadsModule],
})
export class AppModule {}
