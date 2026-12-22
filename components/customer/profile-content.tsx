"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import {
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  ImagePlus,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { imageBaseUrl } from "@/lib/constants";
import { useGetCustomerProfileQuery, useUpdateProfileMutation } from "@/redux/services/customer-api";

type SaveStatus = { type: "success" | "error"; message: string } | null;

export function ProfileContent() {
  const [formData, setFormData] = useState({ name: "", email: "", mobile: "" });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [status, setStatus] = useState<SaveStatus>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data, isLoading } = useGetCustomerProfileQuery();
  const [updateProfile, { isLoading: isSubmitting }] = useUpdateProfileMutation();

  useEffect(() => {
    if (!data) return;
    setFormData({ name: data.name || "", email: data.email || "", mobile: data.phone || "" });
    setProfilePreviewUrl(data.image ? `${imageBaseUrl}${data.image}` : null);
  }, [data]);

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(null), 4500);
    return () => window.clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    return () => {
      if (profilePreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(profilePreviewUrl);
    };
  }, [profilePreviewUrl]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setProfileImageFile(file);
    setProfilePreviewUrl(URL.createObjectURL(file));
    setRemoveImage(false);
    event.target.value = "";
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    const form = new FormData();
    form.append("name", formData.name.trim());
    form.append("phone", formData.mobile.trim());
    if (profileImageFile) form.append("image", profileImageFile);
    else if (removeImage) form.append("remove_image", "1");

    try {
      await updateProfile(form).unwrap();
      setStatus({ type: "success", message: "Your profile has been updated." });
      setProfileImageFile(null);
      setRemoveImage(false);
    } catch (error) {
      console.error("Failed to update profile", error);
      setStatus({ type: "error", message: "We couldn’t save your changes. Please try again." });
    } finally {
      setConfirmOpen(false);
    }
  };

  const removeProfilePhoto = () => {
    setProfilePreviewUrl(null);
    setProfileImageFile(null);
    setRemoveImage(Boolean(data?.image));
  };

  const initials = formData.name.trim()
    ? formData.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0].toUpperCase()).join("")
    : "U";

  return (
    <div className="min-h-full bg-gradient-to-b from-primary-500/[0.04] via-slate-50 to-white px-4 py-5 pb-24 sm:px-6 sm:py-7 sm:pb-8 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary-900">
              <Sparkles className="h-4 w-4" /> Your account
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Profile settings</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">A little space to keep your details current and your account feeling like yours.</p>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-primary-500/15 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm sm:flex">
            <ShieldCheck className="h-4 w-4 text-primary-500" /> Private and secure
          </div>
        </header>

        {status && (
          <div role="status" aria-live="polite" className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${status.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}>
            {status.type === "success" ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <ShieldCheck className="h-5 w-5 shrink-0" />}
            {status.message}
          </div>
        )}

        {isLoading ? (
          <div className="grid animate-pulse gap-5 lg:grid-cols-[0.9fr_1.4fr]">
            <div className="h-72 rounded-[28px] bg-slate-200/70" />
            <div className="h-[440px] rounded-[28px] bg-slate-200/70" />
          </div>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[0.9fr_1.4fr]">
            <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-primary-500 via-primary-500 to-primary-900 p-6 text-white shadow-xl shadow-primary-900/15 sm:p-7">
              <div className="pointer-events-none absolute -right-16 -top-20 -z-10 h-56 w-56 rounded-full border-[30px] border-white/10" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide backdrop-blur">MEMBER PROFILE</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15"><Sparkles className="h-4 w-4" /></span>
              </div>

              <div className="mt-8 flex flex-col items-center text-center">
                <div className="relative">
                  <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-white/80 bg-white/20 shadow-xl ring-8 ring-white/10">
                    {profilePreviewUrl ? (
                      <Image src={profilePreviewUrl} alt={`${formData.name || "Your"} profile`} fill sizes="128px" unoptimized className="object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-3xl font-bold tracking-wide text-white">{initials}</span>
                    )}
                  </div>
                  <button type="button" onClick={() => fileInputRef.current?.click()} aria-label="Change profile photo" className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary-500 bg-white text-primary-900 shadow-lg transition hover:scale-105 hover:bg-primary-500/5">
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
                <h2 className="mt-5 text-2xl font-bold">{formData.name || "Your name"}</h2>
                <p className="mt-1 text-sm text-white/75">Make your account feel personal.</p>
                <div className="mt-6 grid w-full grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-3 text-left backdrop-blur">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-white/65">Email</p>
                    <p className="mt-1 truncate text-sm font-medium">{formData.email || "Not added"}</p>
                  </div>
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-3 text-left backdrop-blur">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-white/65">Mobile</p>
                    <p className="mt-1 truncate text-sm font-medium">{formData.mobile || "Not added"}</p>
                  </div>
                </div>
              </div>
            </section>

            <form onSubmit={handleSubmit} className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-sm shadow-slate-200/50">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-900"><UserRound className="h-5 w-5" /></div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Personal information</h2>
                    <p className="mt-1 text-sm text-slate-500">These details help us keep your orders connected to you.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-5 px-5 py-6 sm:px-7">
                <div className="space-y-2">
                  <label htmlFor="profile-name" className="text-sm font-semibold text-slate-700">Full name</label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-primary-500" />
                    <Input id="profile-name" type="text" name="name" autoComplete="name" required disabled={isSubmitting} value={formData.name} onChange={handleChange} placeholder="Your full name" className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-11 focus-visible:border-primary-500 focus-visible:ring-primary-500/20" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="profile-email" className="text-sm font-semibold text-slate-700">Email address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-primary-500" />
                    <Input id="profile-email" type="email" name="email" autoComplete="email" value={formData.email} readOnly className="h-12 rounded-xl border-slate-200 bg-slate-100/80 pl-11 text-slate-500" />
                    <span className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-emerald-700 shadow-sm"><Check className="h-3 w-3" /> Verified</span>
                  </div>
                  <p className="pl-1 text-xs text-slate-400">Email is used for account sign-in and can’t be changed here.</p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="profile-mobile" className="text-sm font-semibold text-slate-700">Mobile number</label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-primary-500" />
                    <Input id="profile-mobile" type="tel" name="mobile" autoComplete="tel" required disabled={isSubmitting} value={formData.mobile} onChange={handleChange} placeholder="Add your mobile number" className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-11 focus-visible:border-primary-500 focus-visible:ring-primary-500/20" />
                  </div>
                </div>

                <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageChange} className="sr-only" aria-label="Upload profile photo" />
                <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-primary-500/30 bg-primary-500/[0.035] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary-900 shadow-sm"><ImagePlus className="h-5 w-5" /></div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Profile photo</p>
                      <p className="mt-0.5 text-xs text-slate-500">JPG, PNG or WebP. A square image looks best.</p>
                    </div>
                  </div>
                  <div className="flex gap-2 sm:shrink-0">
                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="h-9 border-primary-500/25 bg-white text-primary-900 hover:bg-primary-500/5">
                      <Camera className="mr-2 h-4 w-4" /> {profilePreviewUrl ? "Change" : "Upload"}
                    </Button>
                    {profilePreviewUrl && (
                      <Button type="button" variant="ghost" onClick={removeProfilePhoto} aria-label="Remove profile photo" className="h-9 px-3 text-slate-500 hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <p className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck className="h-4 w-4 text-primary-500" /> Your personal details stay protected.</p>
                <Button type="submit" disabled={isSubmitting || isLoading} className="h-11 w-full rounded-xl bg-primary-500 px-5 font-semibold text-white shadow-md shadow-primary-500/20 hover:brightness-95 sm:w-auto">
                  {isSubmitting ? "Saving changes…" : "Save changes"}
                  {!isSubmitting && <ChevronRight className="ml-1 h-4 w-4" />}
                </Button>
              </div>
            </form>
          </div>
        )}

        <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent className="rounded-3xl sm:max-w-md">
            <DialogHeader>
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-900"><UserRound className="h-5 w-5" /></div>
              <DialogTitle className="text-xl">Save your profile changes?</DialogTitle>
              <DialogDescription>Review your updated details before saving them to your account.</DialogDescription>
            </DialogHeader>
            <div className="space-y-3 rounded-2xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between gap-4"><span className="text-slate-500">Name</span><span className="text-right font-semibold text-slate-800">{formData.name || "—"}</span></div>
              <div className="flex justify-between gap-4"><span className="text-slate-500">Mobile</span><span className="text-right font-semibold text-slate-800">{formData.mobile || "—"}</span></div>
              <div className="flex justify-between gap-4"><span className="text-slate-500">Photo</span><span className="text-right font-semibold text-slate-800">{profileImageFile ? "New photo selected" : removeImage ? "Will be removed" : "No change"}</span></div>
            </div>
            <DialogFooter className="gap-2 sm:gap-2">
              <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)} disabled={isSubmitting} className="rounded-xl">Keep editing</Button>
              <Button type="button" onClick={handleConfirm} disabled={isSubmitting} className="rounded-xl bg-primary-500 text-white hover:brightness-95">
                {isSubmitting ? "Saving…" : "Confirm and save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
