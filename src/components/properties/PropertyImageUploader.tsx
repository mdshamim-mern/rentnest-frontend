"use client";

import { useRef, useState } from "react";
import { UploadCloud, X, Star, ImagePlus } from "lucide-react";
import toast from "react-hot-toast";

export interface PropertyPhotoItem {
  id: string;
  previewUrl: string;
  file?: File;
  isExisting: boolean;
}

interface PropertyImageUploaderProps {
  photos: PropertyPhotoItem[];
  onChange: React.Dispatch<React.SetStateAction<PropertyPhotoItem[]>>;
  maxPhotos?: number;
}

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB (matches backend limit)

const createItemId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export default function PropertyImageUploader({
  photos,
  onChange,
  maxPhotos = 20,
}: PropertyImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const addFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (!incoming.length) return;

    const remainingSlots = maxPhotos - photos.length;
    if (remainingSlots <= 0) {
      toast.error(`You can upload up to ${maxPhotos} photos.`);
      return;
    }

    const validItems: PropertyPhotoItem[] = [];
    let invalidTypeCount = 0;
    let oversizedCount = 0;

    for (const file of incoming) {
      if (!ALLOWED_TYPES.has(file.type)) {
        invalidTypeCount++;
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        oversizedCount++;
        continue;
      }
      if (validItems.length >= remainingSlots) break;

      validItems.push({
        id: createItemId(),
        previewUrl: URL.createObjectURL(file),
        file,
        isExisting: false,
      });
    }

    if (invalidTypeCount > 0) {
      toast.error("Only JPEG, PNG, WEBP, and GIF images are allowed.");
    }
    if (oversizedCount > 0) {
      toast.error("Each image must be 5MB or smaller.");
    }
    if (incoming.length > remainingSlots && validItems.length === remainingSlots) {
      toast.error(`Only ${maxPhotos} photos are allowed in total.`);
    }

    if (validItems.length > 0) {
      onChange((prev) => [...prev, ...validItems]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      addFiles(e.dataTransfer.files);
    }
  };

  const removePhoto = (id: string) => {
    onChange((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target && !target.isExisting && target.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const setAsCover = (id: string) => {
    onChange((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (idx <= 0) return prev;
      const next = [...prev];
      const [selected] = next.splice(idx, 1);
      next.unshift(selected);
      return next;
    });
    toast.success("Cover photo updated");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700">
          Property Photos *{" "}
          <span className="text-slate-400 font-normal">
            ({photos.length}/{maxPhotos} · First photo is the cover)
          </span>
        </label>
        {photos.length > 0 && photos.length < maxPhotos && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            <ImagePlus className="h-4 w-4" />
            Add more
          </button>
        )}
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
          isDragging
            ? "border-teal-500 bg-teal-50/70"
            : "border-slate-300 bg-white/80 hover:border-teal-400 hover:bg-slate-50/80"
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          <UploadCloud className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Drag &amp; drop property photos here, or click to browse
          </p>
          <p className="text-xs text-slate-500 mt-1">
            JPG, PNG, WEBP, or GIF · Max 5MB per photo · Up to {maxPhotos} photos
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={handleFileInput}
          className="hidden"
        />
      </div>

      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {photos.map((item, idx) => {
            const isCover = idx === 0;
            return (
              <div
                key={item.id}
                className={`relative group aspect-[4/3] rounded-xl overflow-hidden border bg-slate-100 ${
                  isCover ? "border-teal-500 ring-2 ring-teal-500/30" : "border-slate-200"
                }`}
              >
                <img
                  src={item.previewUrl}
                  alt={isCover ? "Cover photo preview" : `Property photo ${idx + 1}`}
                  className="h-full w-full object-cover"
                />

                {isCover ? (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-teal-600/90 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                    <Star className="h-3 w-3 fill-current" />
                    Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAsCover(item.id)}
                    className="absolute bottom-2 left-2 rounded-md bg-slate-900/75 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-sm opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-teal-600"
                  >
                    Set as cover
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => removePhoto(item.id)}
                  aria-label="Remove photo"
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/75 text-white backdrop-blur-sm hover:bg-red-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
