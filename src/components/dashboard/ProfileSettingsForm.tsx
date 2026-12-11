"use client";

import React, { useState, useEffect, ChangeEvent } from "react";
import {
  Loader2,
  Save,
  User,
  Mail,
  Phone,
  MessageCircle,
  FileText,
  Lock,
  ImagePlus,
  MapPin,
} from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "@/lib/api/axiosInstance";
import { getUserProfile, updateUserProfile } from "@/lib/api/user.api";
import { useAuthStore } from "@/lib/store/authStore";

interface ProfileSettingsFormProps {
  userId: string;
}

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export default function ProfileSettingsForm({ userId }: ProfileSettingsFormProps) {
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    whatsapp: "",
    bio: "",
    photo: "",
    address: "",
    emailSupportText: "",
    phoneSupportText: "",
    password: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getUserProfile(userId);
        if (res.success && res.data) {
          setPhotoError(false);
          setFormData({
            name: res.data.name || "",
            email: res.data.email || "",
            phone: res.data.phone || "",
            whatsapp: res.data.whatsapp || "",
            bio: res.data.profile?.bio || "",
            photo: res.data.profile?.photo || "",
            address: res.data.profile?.address || "",
            emailSupportText: res.data.profile?.emailSupportText || "",
            phoneSupportText: res.data.profile?.phoneSupportText || "",
            password: "",
          });
        }
      } catch {
        toast.error("Failed to load profile data");
      } finally {
        setIsLoading(false);
      }
    };

    if (userId) {
      fetchProfile();
    }
  }, [userId]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === "photo") {
      setPhotoError(false);
    }
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      toast.error("Only JPEG, PNG, WEBP, or GIF images are allowed.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Profile photo must be 5MB or smaller.");
      return;
    }

    setIsUploading(true);
    const imageFormData = new FormData();
    imageFormData.append("image", file);

    try {
      const res = await axiosInstance.post("/upload", imageFormData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data?.success && res.data?.data?.url) {
        setPhotoError(false);
        setFormData((prev) => ({ ...prev, photo: res.data.data.url }));
        toast.success("Photo uploaded to Cloudinary!");
      } else {
        toast.error(res.data?.message || "Failed to upload photo");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to upload photo");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const payload: Record<string, string> = {
        name: formData.name,
        phone: formData.phone,
        whatsapp: formData.whatsapp,
        bio: formData.bio,
        photo: photoError ? "" : formData.photo,
      };

      if (user?.role === "ADMIN") {
        payload.address = formData.address;
        payload.emailSupportText = formData.emailSupportText;
        payload.phoneSupportText = formData.phoneSupportText;
      }

      if (formData.password.trim() !== "") {
        payload.password = formData.password;
      }

      const res = await updateUserProfile(userId, payload);

      if (res.success) {
        toast.success("Profile updated successfully!");

        if (user) {
          const updatedUser = {
            ...user,
            name: formData.name,
            profile: {
              ...(user as any).profile,
              photo: payload.photo,
              address:
                user.role === "ADMIN"
                  ? formData.address
                  : (user as any).profile?.address,
            },
          };

          const store = useAuthStore as any;
          if (typeof store.setState === "function") {
            store.setState({ user: updatedUser });
          }
        }

        setFormData((prev) => ({
          ...prev,
          password: "",
        }));
      }
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const initials = (formData.name || user?.name || "U")
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const inputClasses =
    "w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all";

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-10 w-10 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm max-w-4xl">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="flex flex-col md:flex-row gap-8 items-start mb-8">
          <div className="shrink-0 flex flex-col items-center gap-4">
            <div className="relative h-32 w-32 rounded-full overflow-hidden border-4 border-teal-100 dark:border-teal-900/60 bg-gradient-to-br from-teal-50 to-slate-100 dark:from-teal-950 dark:to-slate-800 flex items-center justify-center shadow-sm">
              {formData.photo && !photoError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={formData.photo}
                  alt={formData.name || "Profile"}
                  onError={() => setPhotoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-teal-700 dark:text-teal-300 select-none">
                  {initials}
                </span>
              )}
              {isUploading && (
                <div className="absolute inset-0 bg-white/70 dark:bg-slate-900/70 flex items-center justify-center backdrop-blur-sm">
                  <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 w-full max-w-56">
              <div className="relative w-full">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageUpload}
                  disabled={isUploading}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                />
                <div className="flex items-center justify-center gap-2 bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800 px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors w-full">
                  <ImagePlus className="h-4 w-4" />
                  {isUploading ? "Uploading..." : "Upload Photo"}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1" />
                <span className="text-xs font-medium text-slate-400">OR</span>
                <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1" />
              </div>

              <input
                type="text"
                name="photo"
                value={formData.photo}
                onChange={handleChange}
                placeholder="Paste image URL here..."
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
              />
            </div>
          </div>

          <div className="flex-1 w-full grid grid-cols-1 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                <User className="h-4 w-4 text-teal-600 dark:text-teal-400" /> Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={inputClasses}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-400" /> Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                readOnly
                disabled
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Phone className="h-4 w-4 text-teal-600 dark:text-teal-400" /> Phone Number
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+8801..."
              className={inputClasses}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> WhatsApp Number
            </label>
            <input
              type="text"
              name="whatsapp"
              value={formData.whatsapp}
              onChange={handleChange}
              placeholder="+8801..."
              className={inputClasses}
            />
          </div>

          {user?.role === "ADMIN" && (
            <>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-teal-600 dark:text-teal-400" /> Office Location / Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="e.g. 123 Real Estate Avenue, Dhaka"
                  className={inputClasses}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <Mail className="h-4 w-4 text-teal-600 dark:text-teal-400" /> Email Support Text (For Contact Page)
                </label>
                <input
                  type="text"
                  name="emailSupportText"
                  value={formData.emailSupportText}
                  onChange={handleChange}
                  placeholder="e.g. We typically reply within 24 hours."
                  className={inputClasses}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <Phone className="h-4 w-4 text-teal-600 dark:text-teal-400" /> Phone Support Text (For Contact Page)
                </label>
                <input
                  type="text"
                  name="phoneSupportText"
                  value={formData.phoneSupportText}
                  onChange={handleChange}
                  placeholder="e.g. Available Mon-Fri, 9am-6pm."
                  className={inputClasses}
                />
              </div>
            </>
          )}

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <FileText className="h-4 w-4 text-teal-600 dark:text-teal-400" /> Bio / About
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={4}
              placeholder="Write something about yourself..."
              className={`${inputClasses} resize-none`}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Lock className="h-4 w-4 text-rose-500" /> New Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Leave blank to keep current password"
              className={inputClasses}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-8 py-3.5 rounded-xl font-bold shadow-md shadow-teal-900/15 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            {isSaving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
