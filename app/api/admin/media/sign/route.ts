import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin";
import { cloudinary } from "@/lib/cloudinary";
import { isSameOriginRequest } from "@/lib/security";

const maxFileBytes = 8 * 1024 * 1024;
const fileSchema = z.object({
  name: z.string().trim().min(1).max(160),
  type: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
  size: z.number().int().positive().max(maxFileBytes),
});
const requestSchema = z.object({ files: z.array(fileSchema).min(1).max(5) });

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }

  let files: z.infer<typeof requestSchema>["files"];
  try {
    ({ files } = requestSchema.parse(await request.json()));
  } catch {
    return NextResponse.json({ error: "Choose up to five supported files under 8 MB each." }, { status: 400 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ error: "Media uploads are not configured." }, { status: 503 });
  }

  const uploads = files.map((file) => {
    const resourceType = file.type === "application/pdf" ? "raw" : "image";
    const allowedFormats = resourceType === "raw" ? "pdf" : "jpg,png,webp";
    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = randomUUID();
    const parameters = {
      timestamp,
      folder: "sree-avani/projects",
      public_id: publicId,
      allowed_formats: allowedFormats,
      overwrite: false,
    };
    const signature = cloudinary.utils.api_sign_request(parameters, apiSecret);
    return {
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      resourceType,
      alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim().slice(0, 160),
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      parameters: { ...parameters, api_key: apiKey, signature },
    };
  });

  return NextResponse.json({ uploads });
}
