declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    STRIDEX_HOST?: string;
    BUCKET?: R2Bucket;
  }
}
