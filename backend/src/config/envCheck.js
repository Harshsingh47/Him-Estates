export function validateEnvironment() {
  const required = ["DATABASE_URL"];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

  if (process.env.NODE_ENV === "production") {
    const prodRecommended = ["AUTH_SECRET", "CSRF_SECRET", "FRONTEND_URL"];
    const prodMissing = prodRecommended.filter((key) => !process.env[key]);
    if (prodMissing.length > 0) {
      console.warn(
        `[Security Warning] Missing recommended production environment variables: ${prodMissing.join(", ")}`
      );
    }
  }
}

export function getEnvironmentDiagnostics() {
  return {
    nodeEnv: process.env.NODE_ENV || "development",
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    directUrlConfigured: Boolean(process.env.DIRECT_URL),
    authSecretConfigured: Boolean(process.env.AUTH_SECRET),
    csrfSecretConfigured: Boolean(process.env.CSRF_SECRET),
    storageProvider: process.env.STORAGE_PROVIDER || "local",
    cloudinaryConfigured: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    ),
    whatsappMode: process.env.WHATSAPP_API_MODE || "click_to_chat",
  };
}
