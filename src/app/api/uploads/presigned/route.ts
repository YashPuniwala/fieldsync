import { NextRequest } from "next/server";
import { z } from "zod";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

const schema = z.object({
  fileName: z.string(),
  fileType: z.string().regex(/^image\//),
  purpose: z.enum(["job-photo", "signature", "logo"]),
  jobId: z.string().optional(),
});

// POST /api/uploads/presigned
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const { fileName, fileType, purpose, jobId } = parsed.data;

  const awsKey = process.env.AWS_ACCESS_KEY_ID;
  const awsSecret = process.env.AWS_SECRET_ACCESS_KEY;
  const bucket = process.env.AWS_S3_BUCKET;
  const region = process.env.AWS_REGION ?? "ap-south-1";

  // Stub if no AWS configured
  if (!awsKey || !awsSecret || !bucket || awsKey.startsWith("your-")) {
    const stubUrl = `https://stub-s3.fieldsync.ai/${purpose}/${uuidv4()}-${fileName}`;
    return apiOk({
      uploadUrl: null,
      fileUrl: stubUrl,
      stub: true,
      message: "AWS S3 not configured — returning stub URL for development",
    });
  }

  const s3 = new S3Client({ region, credentials: { accessKeyId: awsKey, secretAccessKey: awsSecret } });

  const key = `${purpose}/${req.user.companyId ?? "public"}/${jobId ? `${jobId}/` : ""}${uuidv4()}-${fileName}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: fileType,
    Metadata: {
      uploadedBy: req.user.sub,
      companyId: req.user.companyId ?? "",
      purpose,
    },
  });

  const uploadUrl = await getSignedUrl(s3, command, {
    expiresIn: Number(process.env.AWS_S3_PRESIGNED_EXPIRY ?? 300),
  });

  const fileUrl = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;

  return apiOk({ uploadUrl, fileUrl, key });
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN"]);
