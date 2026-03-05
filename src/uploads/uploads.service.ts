import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_CLIENT } from "../supabase/supabase.provider";
import { nanoid } from "nanoid";

const BUCKET_NAME = "review-images";

@Injectable()
export class UploadsService {
  @Inject(SUPABASE_CLIENT)
  private readonly supabase!: SupabaseClient;

  private bucketReady = false;

  private async ensureBucket(): Promise<void> {
    if (this.bucketReady) return;

    const { data: buckets } = await this.supabase.storage.listBuckets();
    const exists = buckets?.some((b) => b.name === BUCKET_NAME);

    if (!exists) {
      const { error } = await this.supabase.storage.createBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: 5 * 1024 * 1024,
        allowedMimeTypes: ["image/jpeg", "image/png", "image/gif", "image/webp"],
      });
      if (error && !error.message.includes("already exists")) {
        throw new InternalServerErrorException(`Bucket creation failed: ${error.message}`);
      }
    }

    this.bucketReady = true;
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    await this.ensureBucket();

    const ext = file.originalname.split(".").pop() ?? "png";
    const filePath = `${Date.now()}-${nanoid(8)}.${ext}`;

    const { error } = await this.supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new InternalServerErrorException(`Upload failed: ${error.message}`);
    }

    const { data } = this.supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
    return data.publicUrl;
  }
}
