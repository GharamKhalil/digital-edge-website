declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    /** resend (الإنتاج) أو log (التطوير المحلي فقط). */
    EMAIL_PROVIDER?: string;
    /** مفتاح Resend السري (re_...). لا يوضع في الواجهة ولا في Git. */
    EMAIL_API_KEY?: string;
    /** المرسل، مثل: Digital Edge <noreply@your-domain.com> */
    EMAIL_FROM?: string;
    /** المستلم (أو عدة عناوين بفواصل). الافتراضي بريد الشركة في config/contact.ts. */
    EMAIL_TO?: string;
    /** important | all | off */
    CHAT_EMAIL_POLICY?: string;
  }
}
