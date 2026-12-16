export type StoredMediaAsset = {
  url: string;
  publicId: string;
  alt: string;
  resourceType: "image" | "raw";
  format: string;
  bytes: number;
  createdAt: Date;
};
