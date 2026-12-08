import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import PageMeta from "../components/common/PageMeta";
import { usePermission } from "../context/PermissionContext";

interface ProfileForm {
  name: string;
  email: string;
  phoneNo: string;
  address: string;
  bio: string;
}

const emptyProfile: ProfileForm = {
  name: "",
  email: "",
  phoneNo: "",
  address: "",
  bio: "",
};

export default function UserProfiles() {
  const { user, loading, updateUser } = usePermission();
  const [form, setForm] = useState<ProfileForm>(emptyProfile);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || user.staffName || user.adminName || "",
        email: user.email || "",
        phoneNo: user.phoneNo || user.mobile || "",
        address: user.address || "",
        bio: user.bio || "",
      });
    }
  }, [user]);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setMessage("");
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/auth/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const result = await response.json();

      if (!response.ok || !result.success || !result.data?.user) {
        throw new Error(result.message || "Unable to update your profile.");
      }

      updateUser(result.data.user);
      setMessage("Profile updated successfully.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const fieldClassName =
    "w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-800 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:text-white/90";

  return (
    <>
      <PageMeta
        title={window.location.host}
        description="View and update your account profile."
      />
      <PageBreadcrumb pageTitle="Profile" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <h3 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
          My Profile
        </h3>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          Update your account details below.
        </p>

        {loading && !user ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading profile...</p>
        ) : !user ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Sign in to view and edit your profile.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Name
                <input
                  className={`${fieldClassName} mt-2`}
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Email
                <input
                  className={`${fieldClassName} mt-2`}
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Phone number
                <input
                  className={`${fieldClassName} mt-2`}
                  type="tel"
                  name="phoneNo"
                  value={form.phoneNo}
                  onChange={handleChange}
                  maxLength={10}
                  inputMode="numeric"
                  required
                />
              </label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Address
                <input
                  className={`${fieldClassName} mt-2`}
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                />
              </label>
            </div>
            {/* <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Bio
              <textarea
                className={`${fieldClassName} mt-2 min-h-28 resize-y`}
                name="bio"
                value={form.bio}
                onChange={handleChange}
              />
            </label> */}
            {error && <p className="text-sm text-error-500">{error}</p>}
            {message && <p className="text-sm text-success-500">{message}</p>}
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        )}
      </div>
    </>
  );
}
