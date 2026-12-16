import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const configuredName = process.env.MONGODB_DB?.trim() ?? "";
const databaseName = /^[A-Za-z0-9_-]{1,63}$/.test(configuredName)
  ? configuredName
  : "sree_avani_properties";

if (!uri) throw new Error("MONGODB_URI is required.");

const now = new Date();
const records = [
  {
    name: "Yadadri Farms",
    slug: "yadadri-farms",
    status: "published",
    developmentStatus: "ongoing",
    featured: true,
    projectNumber: "Project 01",
    category: "Farm project",
    location: "Peddakandukur, Yadadri",
    address: "Peddakandukur, Yadadri, Telangana",
    type: "Farm plots",
    description: "A gated community farm site with open land, fruit plantation and considered lifestyle facilities.",
    overview: "Yadadri Farms brings together farm plots, fruit plantation and lifestyle facilities in a planned community at Peddakandukur.",
    gallery: [],
    highlights: ["121 SQ.YDS", "242 SQ.YDS", "30 FT Proposed Roads", "Fruit Plantation"],
    amenities: ["Gated Community Farm Site", "Precasting Wall", "30' Feet Roads", "Fruit Plantation", "Mini Club House with Guest Rooms", "Mini Swimming Pool with Lawn", "CCTV & 24/7 Security", "Bore Water Connection & Drip Irrigation", "Nature House / Modern Farm House", "Container on Customer Demand"],
    specifications: [],
    locationHighlights: ["Adjacent Warangal Highway", "National Highway 163", "Close to Yadadri Temple City & Deer Park", "2 min. drive from Yadagirigutta Temple", "2 min. drive to Gutta Bus Depot", "2 min. drive to MMTS", "Near Bhongiri Fort", "Surrounded by Educational Institutions", "Close to Rashtrapati Bhavan"],
    locationDetails: ["Beside Yadadri Temple and Yadadri Village", "Wangapally (MMTS) Railway Station", "Surendrapuri Temple", "Just 6 kms to Yadadri District Collector Office", "1.5 kms to Warangal Highway"],
    configurations: [],
    plotSizes: ["121 SQ.YDS", "242 SQ.YDS"],
    floorPlans: [],
    priceNote: "",
    mapUrl: "",
    videoUrl: "",
    reraNumber: "",
    seoTitle: "Yadadri Farms | Sree Avani Properties",
    seoDescription: "Yadadri Farms at Peddakandukur.",
    createdAt: now,
    updatedAt: now,
  },
  
];

const client = new MongoClient(uri);
try {
  await client.connect();
  const db = client.db(databaseName);
  const projects = db.collection("projects");
  await projects.createIndex({ slug: 1 }, { unique: true });
  await projects.createIndex({ status: 1, featured: -1, createdAt: -1 });
  await projects.createIndex({ status: 1, category: 1 });
  for (const project of records) {
    await projects.updateOne({ slug: project.slug }, { $setOnInsert: project }, { upsert: true });
    await projects.updateOne(
      { slug: project.slug, locationHighlights: { $exists: false } },
      { $set: { locationHighlights: project.locationHighlights, locationDetails: project.locationDetails } },
    );
  }
  await projects.updateOne(
    { slug: "yadadri-farms", "coverImage.url": { $regex: "^https://images\\.unsplash\\.com/" } },
    { $unset: { coverImage: "" } },
  );
  await projects.updateOne(
    { slug: "yadadri-farms" },
    { $pull: { gallery: { url: { $regex: "^https://images\\.unsplash\\.com/" } } } },
  );
  await projects.deleteOne({
    slug: "coming-soon",
    name: "Coming Soon",
    status: "draft",
    description: "A new project from Sree Avani Properties. Project details will be announced soon.",
  });
  await db.collection("leads").createIndex({ createdAt: -1 });
  await db.collection("leads").createIndex({ status: 1, createdAt: -1 });
  await db.collection("media").createIndex({ publicId: 1 }, { unique: true });
  await db.collection("siteSettings").updateOne(
    { _id: "primary" },
    {
      $setOnInsert: {
        brandName: "Sree Avani Properties",
        tagline: "Real Estate · Projects",
        contactPhone: "",
        contactEmail: "",
        whatsapp: "",
        officeAddress: ["JBM ARCADE Building,", "Flat No.102 1st Floor,", "Road No.02,", "Mamata Nagar Colony,", "Nagole,", "Hyderabad,", "Telangana-500068"],
        officeMapUrl: "",
        instagramUrl: "",
        facebookUrl: "",
        linkedinUrl: "",
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true },
  );
  console.log("Existing project content and default website settings migrated safely.");
} finally {
  await client.close();
}
