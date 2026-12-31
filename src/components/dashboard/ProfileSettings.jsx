
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { toast } from "react-toastify";

import {
  FiUser,
  FiMail,
  FiCamera,
  FiLogOut,
  FiSave,
  FiShield,
  FiLoader,
  FiArrowRight,
  FiUpload,
  FiX,
  FiBriefcase,
} from "react-icons/fi";

const ProfileSettings = () => {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [updating, setUpdating] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  // Clean up temporary preview URL
  useEffect(() => {
    return () => {
      if (previewImage) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  // Handle profile image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed!");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB!");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  // Remove selected image
  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewImage("");

    const fileInput = document.getElementById("image");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // Update profile information
  const handleUpdateUser = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const name = formData.get("name")?.trim();

    if (!name) {
      toast.error("Please enter your name!");
      return;
    }

    try {
      setUpdating(true);

      let imageUrl = user.image || "";

      // Upload new profile image
      if (selectedFile) {
        const uploadData = new FormData();

        uploadData.append("image", selectedFile);

        const uploadResult = await apiFetch(
          "/profile/upload-image",
          {
            method: "POST",
            body: uploadData,
          }
        );

        if (!uploadResult?.success || !uploadResult?.url) {
          throw new Error(
            uploadResult?.message || "Image upload failed!"
          );
        }

        imageUrl = uploadResult.url;
      }

      // Update user information
      const updateResult = await apiFetch("/profile/update", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          image: imageUrl,
        }),
      });

      if (!updateResult?.success) {
        throw new Error(
          updateResult?.message || "Failed to update profile!"
        );
      }

      toast.success("Profile updated successfully!");

      setSelectedFile(null);
      setPreviewImage("");

      await authClient.getSession();

      router.refresh();
    } catch (error) {
      console.error("Profile update error:", error);

      toast.error(
        error.message || "Failed to update profile!"
      );
    } finally {
      setUpdating(false);
    }
  };

  // Sign out user
  const handleSignOut = async () => {
    try {
      setSigningOut(true);

      const { error } = await authClient.signOut();

      if (error) {
        toast.error("Sign out failed. Please try again!");
        return;
      }

      toast.success("Signed out successfully!");

      router.replace("/signin");
    } catch (error) {
      console.error("Sign out error:", error);

      toast.error("Unable to sign out!");
    } finally {
      setSigningOut(false);
    }
  };

  // Loading state
  if (isPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FAFCFA]">
        <FiLoader className="h-10 w-10 animate-spin text-[#174B35]" />
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FAFCFA] px-4 py-8">
        <div className="w-full max-w-md rounded-3xl border border-[#E8F0EB] bg-white p-6 text-center shadow-sm sm:p-8">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F0EB]">
            <FiBriefcase className="h-8 w-8 text-[#174B35]" />
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-[#174B35]">
            Please Sign In
          </h1>

          <p className="mt-3 text-sm leading-7 text-gray-500">
            Sign in to your CaterPro account to manage your
            personal information.
          </p>

          <button
            onClick={() => router.push("/signin")}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#174B35] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#103b29]"
          >
            Sign In
            <FiArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <section className="min-h-screen min-w-0 bg-[#FAFCFA] px-3 py-8 sm:px-6 sm:py-10 lg:px-8">

      <div className="mx-auto w-full max-w-5xl min-w-0">

        {/* Page Heading */}
        <div className="mb-8 text-center sm:mb-10">

          <span className="inline-flex items-center gap-2 rounded-full bg-[#E8F0EB] px-4 py-2 text-xs font-bold text-[#174B35] sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-[#F07824]" />
            ACCOUNT SETTINGS
          </span>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#174B35] sm:text-4xl">
            My Profile
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
            Manage your personal information and keep your
            CaterPro account up to date.
          </p>

        </div>

        {/* Profile Overview Card */}
        <div className="min-w-0 overflow-hidden rounded-3xl border border-[#E8F0EB] bg-white shadow-sm">

          <div className="h-2 bg-linear-to-r from-[#174B35] to-[#F07824]" />

          <div className="flex min-w-0 flex-col gap-5 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-8">

            <div className="flex min-w-0 items-center gap-3 sm:gap-5">

              {/* Profile Image */}
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#F07824] bg-[#E8F0EB] shadow-sm sm:h-24 sm:w-24">

                {user.image ? (
                  <Image
                    width={96}
                    height={96}
                    src={user.image}
                    alt="Profile picture"
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FiUser className="h-10 w-10 text-[#174B35] sm:h-12 sm:w-12" />
                )}

              </div>

              {/* User Information */}
              <div className="min-w-0">

                <h2 className="wrap-break-words text-lg font-extrabold text-[#174B35] sm:text-2xl">
                  {user.name || "CaterPro User"}
                </h2>

                <p className="mt-1 break-all text-xs text-gray-500 sm:mt-2 sm:text-sm">
                  {user.email}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-3">

                  <span className="inline-flex items-center gap-2 rounded-full bg-[#E8F0EB] px-3 py-1 text-[11px] font-semibold text-[#174B35] sm:text-xs">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Account Active
                  </span>

                  <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-semibold capitalize text-[#F07824] sm:text-xs">
                    {user.role || "customer"}
                  </span>

                </div>
              </div>
            </div>

            {/* Sign Out Button */}
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:border-red-500 hover:bg-red-50 disabled:opacity-60 sm:w-auto"
            >
              {signingOut ? (
                <FiLoader size={18} className="animate-spin" />
              ) : (
                <FiLogOut size={18} />
              )}

              {signingOut ? "Signing Out..." : "Sign Out"}
            </button>

          </div>
        </div>

        {/* Personal Information Card */}
        <div className="mt-6 min-w-0 overflow-hidden rounded-3xl border border-[#E8F0EB] bg-white shadow-sm sm:mt-8">

          {/* Card Heading */}
          <div className="border-b border-[#E8F0EB] px-4 py-5 sm:px-8 sm:py-6">

            <div className="flex min-w-0 items-center gap-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F0EB]">
                <FiUser className="text-[#174B35]" size={22} />
              </div>

              <div className="min-w-0">
                <h2 className="text-lg font-extrabold text-[#174B35] sm:text-2xl">
                  Personal Information
                </h2>

                <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                  Update your name and profile photo.
                </p>
              </div>

            </div>
          </div>

          {/* Profile Form */}
          <div className="p-4 sm:p-8">

            <form onSubmit={handleUpdateUser}>

              <fieldset
                disabled={updating}
                className="flex flex-col gap-5"
              >

                {/* Full Name */}
                <div>

                  <label
                    htmlFor="name"
                    className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"
                  >
                    <FiUser size={17} className="text-[#174B35]" />
                    Full Name
                  </label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    defaultValue={user.name || ""}
                    placeholder="Enter your full name"
                    required
                    maxLength={100}
                    className="w-full min-w-0 rounded-xl border border-[#DCE8DF] bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#174B35] focus:ring-2 focus:ring-[#174B35]/10 sm:text-base"
                  />

                </div>

                {/* Profile Photo */}
                <div>

                  <label
                    htmlFor="image"
                    className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"
                  >
                    <FiCamera size={17} className="text-[#174B35]" />
                    Profile Photo
                  </label>

                  <div className="rounded-2xl border-2 border-dashed border-[#DCE8DF] bg-[#FAFCFA] p-3 sm:p-5">

                    <div className="flex min-w-0 flex-col items-center gap-4 sm:flex-row">

                      {/* Image Preview */}
                      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#DCE8DF] bg-[#E8F0EB] sm:h-24 sm:w-24">

                        {previewImage || user.image ? (
                          <Image
                            src={previewImage || user.image}
                            alt="Profile preview"
                            fill
                            unoptimized
                            className="object-cover"
                            sizes="96px"
                          />
                        ) : (
                          <FiUser className="h-12 w-12 text-[#174B35]" />
                        )}

                      </div>

                      {/* Upload Information */}
                      <div className="min-w-0 flex-1 text-center sm:text-left">

                        <p className="wrap-break-words font-semibold text-gray-800">
                          Upload a new profile photo
                        </p>

                        <p className="mt-1 text-xs leading-6 text-gray-500">
                          JPG, PNG or WebP. Maximum file size 5 MB.
                        </p>

                        <label
                          htmlFor="image"
                          className="mt-3 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E8F0EB] px-4 py-2.5 text-sm font-bold text-[#174B35] transition hover:bg-[#DCE8DF]"
                        >
                          <FiUpload size={17} />
                          Choose Photo
                        </label>

                        <input
                          id="image"
                          name="image"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleImageChange}
                          className="hidden"
                        />

                      </div>

                      {/* Remove Button */}
                      {selectedFile && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          <FiX size={17} />
                          Remove
                        </button>
                      )}

                    </div>

                    {selectedFile && (
                      <p className="mt-4 break-all rounded-lg bg-white p-3 text-xs text-gray-500">
                        Selected: {selectedFile.name}
                      </p>
                    )}

                  </div>
                </div>

                {/* Email Address */}
                <div>

                  <label
                    htmlFor="email"
                    className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"
                  >
                    <FiMail size={17} className="text-[#174B35]" />
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={user.email || ""}
                    readOnly
                    className="w-full min-w-0 cursor-not-allowed rounded-xl border border-[#DCE8DF] bg-[#F5F8F5] px-4 py-3 text-sm text-gray-500 outline-none"
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    Your email address cannot be changed here.
                  </p>

                </div>

                {/* Save Button */}
                <div className="mt-2 border-t border-[#E8F0EB] pt-5">

                  <button
                    type="submit"
                    disabled={updating}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#174B35] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#103b29] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >

                    {updating ? (
                      <>
                        <FiLoader size={19} className="animate-spin" />
                        Uploading & Saving...
                      </>
                    ) : (
                      <>
                        <FiSave size={19} />
                        Save Changes
                      </>
                    )}

                  </button>

                </div>

              </fieldset>
            </form>
          </div>
        </div>

        {/* Account Security Card */}
        <div className="mt-6 rounded-2xl border border-[#E8F0EB] bg-white p-4 shadow-sm sm:p-5">

          <div className="flex items-start gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F0EB]">
              <FiShield className="text-[#174B35]" size={22} />
            </div>

            <div className="min-w-0">

              <h3 className="font-bold text-[#174B35]">
                Your Account, Your Security
              </h3>

              <p className="mt-1 text-sm leading-7 text-gray-500">
                Your CaterPro account information is managed securely.
                Keep your profile details updated for a better
                catering management experience.
              </p>

            </div>
          </div>
        </div>

        {/* Footer Text */}
        <div className="mt-6 text-center sm:mt-8">

          <p className="text-xs leading-6 text-gray-500">
            CaterPro — Making Every Event Special.
          </p>

        </div>

      </div>
    </section>
  );
};

export default ProfileSettings;
