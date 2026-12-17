export type StoredMediaAsset = {
  url: string;
  publicId: string;
  alt: string;
  resourceType: "image" | "raw" | "video";
  format: string;
  bytes: number;
  createdAt: Date;
};
