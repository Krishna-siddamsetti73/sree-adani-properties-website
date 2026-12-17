import type { ProjectAsset } from "@/lib/models";

type SignedUpload = {
  uploadUrl: string;
  resourceType: "image" | "raw" | "video";
  alt: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  parameters: Record<string, string | number | boolean>;
};

type CloudinaryUploadResult = {
  public_id: string;
  secure_url: string;
  resource_type: "image" | "raw" | "video";
  format: string;
  bytes: number;
};

function uploadToCloudinary(file: File, upload: SignedUpload, onProgress: (loaded: number) => void) {
  return new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const formData = new FormData();
    Object.entries(upload.parameters).forEach(([key, value]) => formData.append(key, String(value)));
    formData.append("file", file);

    const request = new XMLHttpRequest();
    request.open("POST", upload.uploadUrl);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.min(event.loaded, file.size));
    };
    request.onerror = () => reject(new Error("Network error while uploading to Cloudinary."));
    request.onload = () => {
      let result: CloudinaryUploadResult | { error?: { message?: string } };
      try {
        result = JSON.parse(request.responseText);
      } catch {
        reject(new Error("Cloudinary returned an unreadable response."));
        return;
      }
      if (request.status < 200 || request.status >= 300 || !("public_id" in result)) {
        reject(new Error("Cloudinary could not upload this file."));
        return;
      }
      resolve(result);
    };
    request.send(formData);
  });
}

export async function uploadFiles(files: File[], onProgress: (progress: number) => void) {
  const signResponse = await fetch("/api/admin/media/sign", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ files: files.map((file) => ({ name: file.name, type: file.type, size: file.size })) }),
  });
  const signResult = await signResponse.json();
  if (!signResponse.ok || !Array.isArray(signResult.uploads)) {
    throw new Error(signResult.error || "A secure upload could not be prepared.");
  }

  const signedUploads = signResult.uploads as SignedUpload[];
  const uploaded: Array<{ publicId: string; resourceType: "image" | "raw" | "video"; alt: string }> = [];
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
  let completedBytes = 0;

  try {
    for (const [index, file] of files.entries()) {
      const result = await uploadToCloudinary(file, signedUploads[index], (loaded) => {
        onProgress(Math.round(((completedBytes + loaded) / totalBytes) * 100));
      });
      uploaded.push({
        publicId: result.public_id,
        resourceType: result.resource_type,
        alt: signedUploads[index].alt,
      });
      completedBytes += file.size;
    }

    const response = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ assets: uploaded }),
    });
    const result = await response.json();
    if (!response.ok || !Array.isArray(result.media)) {
      throw new Error(result.error || "Uploaded files could not be added to the media library.");
    }
    onProgress(100);
    return result.media as ProjectAsset[];
  } catch (error) {
    await Promise.all(uploaded.map((asset) => fetch("/api/admin/media", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(asset),
    }).catch(() => null)));
    throw error;
  }
}
