import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email address is required").toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number")
    .optional()
    .or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  role: z.enum(["BUYER", "OWNER", "AGENT", "BUILDER"]).default("BUYER"),
  companyName: z.string().trim().max(120).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, "Invalid reset token"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(10, "Invalid verification token"),
});

export const sendOtpSchema = z.object({
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
});

export const verifyOtpSchema = z.object({
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP code"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(100),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  city: z.string().trim().max(80).optional(),
  state: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(600).optional(),
  whatsappOptIn: z.boolean().optional(),
});
