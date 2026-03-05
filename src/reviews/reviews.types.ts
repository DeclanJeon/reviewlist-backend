export type ReviewRow = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  author_name: string;
  rating: number;
  content_html: string;
  category: string | null;
  created_at: string;
};

export type CommentRow = {
  id: string;
  review_id: string;
  parent_id: string | null;
  author_name: string;
  content: string;
  created_at: string;
};

export type CommentWithReplies = {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
  replies: Array<{
    id: string;
    authorName: string;
    content: string;
    createdAt: string;
  }>;
};
