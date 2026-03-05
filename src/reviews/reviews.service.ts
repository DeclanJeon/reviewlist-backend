import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { nanoid } from "nanoid";
import sanitizeHtml from "sanitize-html";
import { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_CLIENT } from "../supabase/supabase.provider";
import { CreateReviewDto } from "./dto/create-review.dto";
import { CreateCommentDto } from "../comments/dto/create-comment.dto";
import { CommentRow, CommentWithReplies, ReviewRow } from "./reviews.types";

const toSlugBase = (value: string): string => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);
};

@Injectable()
export class ReviewsService {
  @Inject(SUPABASE_CLIENT)
  private readonly supabase!: SupabaseClient;

  async listReviews(): Promise<ReviewRow[]> {
    const { data, error } = await this.supabase
      .from("reviews")
      .select("id,slug,title,summary,author_name,rating,content_html,category,created_at")
      .order("created_at", { ascending: false });

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return (data ?? []) as ReviewRow[];
  }

  async getReviewBySlug(slug: string): Promise<{
    review: ReviewRow;
    comments: CommentWithReplies[];
  }> {
    const { data: review, error: reviewError } = await this.supabase
      .from("reviews")
      .select("id,slug,title,summary,author_name,rating,content_html,category,created_at")
      .eq("slug", slug)
      .single();

    if (reviewError || !review) {
      throw new NotFoundException("Review not found");
    }

    const { data: comments, error: commentsError } = await this.supabase
      .from("review_comments")
      .select("id,review_id,parent_id,author_name,content,created_at")
      .eq("review_id", review.id)
      .order("created_at", { ascending: true });

    if (commentsError) {
      throw new InternalServerErrorException(commentsError.message);
    }

    return {
      review: review as ReviewRow,
      comments: this.buildCommentTree((comments ?? []) as CommentRow[]),
    };
  }

  async createReview(dto: CreateReviewDto): Promise<{ slug: string }> {
    const slug = `${toSlugBase(dto.title) || "review"}-${nanoid(6)}`;
    const safeHtml = sanitizeHtml(dto.contentHtml, {
      allowedTags: [
        "p",
        "strong",
        "em",
        "ul",
        "ol",
        "li",
        "blockquote",
        "h2",
        "h3",
        "code",
        "pre",
        "br",
        "img",
        "iframe",
        "div",
      ],
      allowedAttributes: {
        img: ["src", "alt", "title", "width", "height"],
        iframe: ["src", "width", "height", "frameborder", "allow", "allowfullscreen"],
        div: ["data-youtube-video"],
      },
      allowedIframeHostnames: ["www.youtube.com", "youtube.com", "www.youtube-nocookie.com"],
      allowedSchemes: ["http", "https", "mailto"],
    });

    const { error } = await this.supabase.from("reviews").insert({
      slug,
      title: dto.title,
      summary: dto.summary ?? null,
      author_name: dto.authorName,
      rating: dto.rating,
      content_html: safeHtml,
      category: dto.category ?? null,
    });

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return { slug };
  }

  async addCommentToReview(
    slug: string,
    dto: CreateCommentDto,
  ): Promise<{ ok: true }> {
    const { data: review, error: reviewError } = await this.supabase
      .from("reviews")
      .select("id")
      .eq("slug", slug)
      .single();

    if (reviewError || !review) {
      throw new NotFoundException("Review not found");
    }

    const { error } = await this.supabase.from("review_comments").insert({
      review_id: review.id,
      parent_id: null,
      author_name: dto.authorName,
      content: dto.content,
    });

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return { ok: true };
  }

  async addReplyToComment(
    commentId: string,
    dto: CreateCommentDto,
  ): Promise<{ ok: true }> {
    const { data: parentComment, error: parentError } = await this.supabase
      .from("review_comments")
      .select("id,review_id,parent_id")
      .eq("id", commentId)
      .single();

    if (parentError || !parentComment) {
      throw new NotFoundException("Comment not found");
    }

    if (parentComment.parent_id) {
      throw new NotFoundException("Replies can only be added to top-level comments");
    }

    const { error } = await this.supabase.from("review_comments").insert({
      review_id: parentComment.review_id,
      parent_id: parentComment.id,
      author_name: dto.authorName,
      content: dto.content,
    });

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return { ok: true };
  }

  private buildCommentTree(comments: CommentRow[]): CommentWithReplies[] {
    const topLevel = comments.filter((item) => item.parent_id === null);
    const repliesByParent = new Map<string, CommentRow[]>();

    for (const comment of comments) {
      if (!comment.parent_id) {
        continue;
      }

      const existing = repliesByParent.get(comment.parent_id) ?? [];
      existing.push(comment);
      repliesByParent.set(comment.parent_id, existing);
    }

    return topLevel.map((comment) => ({
      id: comment.id,
      authorName: comment.author_name,
      content: comment.content,
      createdAt: comment.created_at,
      replies: (repliesByParent.get(comment.id) ?? []).map((reply) => ({
        id: reply.id,
        authorName: reply.author_name,
        content: reply.content,
        createdAt: reply.created_at,
      })),
    }));
  }
}
