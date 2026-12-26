import React, { useState, useEffect } from "react";
import {
  getProfile,
  updateProfile,
  changePassword,
  uploadProfileImage,
} from "../../server/Api";
import { toast } from "react-toastify";
import {
  User,
  MapPin,
  Shield,
  Camera,
  Loader2,
  ChevronRight,
  X,
  Check,
  Calendar,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import locationsData from "../../locations.json";

const Profile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    Firstname: "",
    LastName: "",
    Email: "",
    PhoneNumber: "",
    DateofBrith: "",
    Gender: "",
    bio: "",
    governorate: "",
    city: "",
    profile_image: "",
    created_at: "",
  });
  const Navigate = useNavigate();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    password: "",
    confirmPassword: "",
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [touched, setTouched] = useState({});

  const isPhoneValid = formData.PhoneNumber.length === 11;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        if (data) {
          // Format date for the input field (YYYY-MM-DD)
          let formattedDate = "";
          if (data.DateofBrith) {
            const d = new Date(data.DateofBrith);
            if (!isNaN(d.getTime())) {
              // Use local time to avoid timezone shifting the day backwards
              const year = d.getFullYear();
              const month = String(d.getMonth() + 1).padStart(2, "0");
              const day = String(d.getDate()).padStart(2, "0");
              formattedDate = `${year}-${month}-${day}`;
            }
          }

          setFormData({
            Firstname: data.Firstname || "",
            LastName: data.LastName || "",
            Email: data.Email || "",
            PhoneNumber: data.PhoneNumber || "",
            DateofBrith: formattedDate,
            Gender: data.Gender || "",
            bio: data.bio || "",
            governorate: data.governorate || "",
            city: data.city || "",
            profile_image: data.profile_image || "",
            created_at: data.created_at || "",
          });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        if (error.message !== "Profile not found") {
          toast.error("Failed to load profile data.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));

    if (name === "PhoneNumber") {
      const cleaned = value.replace(/\D/g, "").slice(0, 11);
      setFormData((prev) => ({ ...prev, [name]: cleaned }));
      return;
    }

    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      // Reset city if governorate changes
      if (name === "governorate") {
        newData.city = "";
      }
      return newData;
    });
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUploadPhoto = () => {
    // Trigger hidden file input
    document.getElementById("profile-upload-input").click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("File is too large. Max size is 2MB.");
      return;
    }

    const uploadFormData = new FormData();
    uploadFormData.append("profile_image", file);

    setSaving(true);
    try {
      const response = await uploadProfileImage(uploadFormData);
      setFormData((prev) => ({
        ...prev,
        profile_image: response.profile_image,
      }));
      toast.success("Photo uploaded successfully!");

      // Update local storage user object
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        user.profile_image = response.profile_image;
        localStorage.setItem("user", JSON.stringify(user));
      }
    } catch (error) {
      console.error("Error uploading photo:", error);
      toast.error(error.message || "Failed to upload photo.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Required fields validation
    const requiredFields = [
      "Firstname",
      "LastName",
      "Email",
      "PhoneNumber",
      "DateofBrith",
      "Gender",
    ];
    const fieldNamesAr = {
      Firstname: "الاسم الأول",
      LastName: "الاسم الأخير",
      Email: "البريد الإلكتروني",
      PhoneNumber: "رقم الهاتف",
      DateofBrith: "تاريخ الميلاد",
      Gender: "الجنس",
    };
    const missingFields = requiredFields.filter(
      (field) => !formData[field] || formData[field] === "",
    );

    if (missingFields.length > 0) {
      const missingNames = missingFields
        .map((field) => fieldNamesAr[field])
        .join("، ");
      toast.error(`الرجاء إكمال البيانات التالية: ${missingNames}`);
      // Mark missing fields as touched to trigger visual error state (if implemented)
      const newTouched = { ...touched };
      missingFields.forEach((field) => (newTouched[field] = true));
      setTouched(newTouched);
      return;
    }

    if (!isPhoneValid) {
      toast.error("رقم الهاتف يجب أن يتكون من 11 رقماً بالضبط");
      return;
    }

    setSaving(true);
    try {
      await updateProfile(formData);
      toast.success("تم تحديث الملف الشخصي بنجاح!");

      // Update local storage user object if it exists so other parts of the app update
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        user.Firstname = formData.Firstname;
        user.LastName = formData.LastName;
        user.Email = formData.Email;
        user.PhoneNumber = formData.PhoneNumber;
        localStorage.setItem("user", JSON.stringify(user));
        Navigate("/profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      // If error is an object with a message property, use it. Otherwise, if it's a string, use it directly.
      const errorMessage =
        (error && typeof error === "object" && error.message) 
          ? error.message 
          : (typeof error === "string" ? error : "حدث خطأ أثناء تحديث الملف الشخصي.");
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const { password, confirmPassword } = passwordForm;

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    // Password must be at least 6 characters, contain 1 uppercase, 1 lowercase, 1 number, and 1 symbol
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/;

    if (!passwordRegex.test(password)) {
      toast.error(
        "Password must be at least 6 characters long and contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 symbol.",
      );
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword(password, confirmPassword);
      toast.success("Password changed successfully!");
      setShowPasswordModal(false);
      setPasswordForm({ password: "", confirmPassword: "" });
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error(error.message || "Failed to change password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const getTimeAgo = (dateString) => {
    if (!dateString) return "Last changed recently";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Last changed recently";

    const now = new Date();
    const diffInMs = now - date;
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return "Last changed today";
    if (diffInDays === 1) return "Last changed yesterday";
    if (diffInDays < 30) return `Last changed ${diffInDays} days ago`;
    const diffInMonths = Math.floor(diffInDays / 30);
    if (diffInMonths < 12) return `Last changed ${diffInMonths} months ago`;
    const diffInYears = Math.floor(diffInMonths / 12);
    return `Last changed ${diffInYears} year${diffInYears > 1 ? "s" : ""} ago`;
  };

  // Get cities for the selected governorate
  const selectedGov = locationsData.governorates.find(
    (g) => g.name === formData.governorate,
  );
  const availableCities = selectedGov ? selectedGov.cities : [];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh] bg-transparent">
        <Loader2 className="w-12 h-12 animate-spin text-navy" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans pb-16 relative">
      <div className="max-w-4xl mx-auto px-6 pt-8">
        {/* Breadcrumb */}
        <div className="flex items-center text-xs text-muted mb-8 font-medium">
          <Link to="/" className="hover:text-navy transition-colors">
            Home
          </Link>
          <ChevronRight size={12} className="mx-1.5 opacity-50" />
          <Link
            to="/profile"
            className="hover:text-navy transition-colors cursor-pointer"
          >
            Profile
          </Link>
          <ChevronRight size={12} className="mx-1.5 opacity-50" />
          <span className="text-navy font-semibold">Edit Profile</span>
        </div>

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-2xl font-bold text-navy tracking-tight mb-1">
            Edit Profile
          </h1>
          <p className="text-sm text-muted">
            Manage your public profile and personal settings.
          </p>
        </div>

        <div className="max-w-3xl">
          {/* Avatar Section */}
          <div className="flex flex-col items-center mb-12">
            <div className="relative group">
              <div className="w-[120px] h-[120px] rounded-full bg-muted flex items-center justify-center overflow-hidden shadow-sm">
                {formData.profile_image ? (
                  <img
                    src={formData.profile_image}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User
                    size={64}
                    className="text-white/60 mt-4"
                    strokeWidth={1.5}
                  />
                )}
              </div>
              <button
                type="button"
                onClick={handleUploadPhoto}
                aria-label="Change your photo"
                className="absolute bottom-0 right-1 bg-navy text-white p-1.5 rounded-full border-2 border-white shadow-sm hover:scale-105 transition-transform"
              >
                <Camera size={14} />
              </button>
            </div>
            <button
              type="button"
              onClick={handleUploadPhoto}
              className="mt-5 px-5 py-2 bg-surface hover:bg-line text-sm font-semibold text-muted rounded-full transition-colors"
            >
              Upload New Photo
            </button>
            <p className="text-xs text-muted mt-2.5">
              JPG, GIF or PNG. Max size of 2MB.
            </p>
            <input
              id="profile-upload-input"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-12">
            {/* Personal Information */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <User size={18} className="text-violet-deep" />
                <h2 className="text-sm font-bold text-navy">
                  Personal Information
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label htmlFor="field-first-name" className="block text-sm font-bold text-muted mb-1.5">
                    First Name
                  </label>
                  <input id="field-first-name"
                    type="text"
                    name="Firstname"
                    value={formData.Firstname}
                    onChange={handleChange}
                    className={`w-full bg-surface border ${touched.Firstname && !formData.Firstname ? "border-red-500" : "border-transparent"} focus:border-line rounded-lg px-4 py-3 text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet`}
                  />
                </div>
                <div>
                  <label htmlFor="field-last-name" className="block text-sm font-bold text-muted mb-1.5">
                    Last Name
                  </label>
                  <input id="field-last-name"
                    type="text"
                    name="LastName"
                    value={formData.LastName}
                    onChange={handleChange}
                    className={`w-full bg-surface border ${touched.LastName && !formData.LastName ? "border-red-500" : "border-transparent"} focus:border-line rounded-lg px-4 py-3 text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label htmlFor="field-email-address" className="block text-sm font-bold text-muted mb-1.5">
                    Email Address
                  </label>
                  <input id="field-email-address"
                    type="email"
                    name="Email"
                    value={formData.Email}
                    onChange={handleChange}
                    className={`w-full bg-surface border ${touched.Email && !formData.Email ? "border-red-500" : "border-transparent"} focus:border-line rounded-lg px-4 py-3 text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet`}
                  />
                </div>
                <div>
                  <label htmlFor="field-phone-number" className="block text-sm font-bold text-muted mb-1.5">
                    Phone Number
                  </label>
                  <input id="field-phone-number"
                    type="text"
                    name="PhoneNumber"
                    value={formData.PhoneNumber}
                    onChange={handleChange}
                    className={`w-full bg-surface border ${touched.PhoneNumber && !isPhoneValid ? "border-red-500" : "border-transparent"} focus:border-line rounded-lg px-4 py-3 text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet`}
                  />
                  {touched.PhoneNumber && !isPhoneValid && (
                    <p className="text-xs text-red-500 mt-1">
                      Must be exactly 11 digits
                    </p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label htmlFor="field-date-of-birth" className="block text-sm font-bold text-muted mb-1.5">
                    Date of Birth
                  </label>
                  <div className="relative">
                    <input id="field-date-of-birth"
                      type="text"
                      readOnly
                      placeholder="DD-MM-YYYY"
                      value={formData.DateofBrith ? formData.DateofBrith.split("-").reverse().join("-") : ""}
                      className={`w-full bg-surface border ${touched.DateofBrith && !formData.DateofBrith ? "border-red-500" : "border-transparent"} focus:border-line rounded-lg px-4 py-3 text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet cursor-pointer`}
                    />
                    <input
                      type="date"
                      aria-label="Date of birth"
                      name="DateofBrith"
                      value={formData.DateofBrith}
                      onChange={handleChange}
                      onClick={(e) => e.target.showPicker && e.target.showPicker()}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Calendar className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted pointer-events-none" size={18} />
                  </div>
                </div>
                <div>
                  <label htmlFor="field-gender" className="block text-sm font-bold text-muted mb-1.5">
                    Gender
                  </label>
                  <select id="field-gender"
                    name="Gender"
                    value={formData.Gender}
                    onChange={handleChange}
                    className={`w-full bg-surface border ${touched.Gender && !formData.Gender ? "border-red-500" : "border-transparent"} focus:border-line rounded-lg px-4 py-3 text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet`}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="field-bio" className="block text-sm font-bold text-muted mb-1.5">
                  Bio
                </label>
                <textarea id="field-bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="w-full bg-surface border border-transparent focus:border-line rounded-lg px-4 py-3 h-[100px] resize-none text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet"
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <MapPin size={18} className="text-violet-deep" />
                <h2 className="text-sm font-bold text-navy">
                  Location
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-5">
                  <label htmlFor="field-governorate" className="block text-sm font-bold text-muted mb-1.5">
                    Governorate
                  </label>
                  <select id="field-governorate"
                    name="governorate"
                    value={formData.governorate}
                    onChange={handleChange}
                    className="w-full bg-surface border border-transparent focus:border-line rounded-lg px-4 py-3 text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet"
                  >
                    <option value="">Select Governorate</option>
                    {locationsData.governorates.map((gov) => (
                      <option key={gov.id} value={gov.name}>
                        {gov.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-7">
                  <label htmlFor="field-city" className="block text-sm font-bold text-muted mb-1.5">
                    City
                  </label>
                  <select id="field-city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={!formData.governorate}
                    className="w-full bg-surface border border-transparent focus:border-line rounded-lg px-4 py-3 text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">Select City</option>
                    {availableCities.map((city) => (
                      <option key={city.id} value={city.name}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Security */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <Shield size={18} className="text-violet-deep" />
                <h2 className="text-sm font-bold text-navy">
                  Security
                </h2>
              </div>
              <div className="bg-surface rounded-lg p-5 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-navy">
                    Password
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    {getTimeAgo(formData.created_at)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(true)}
                  className="text-xs font-bold text-navy bg-white border border-line px-4 py-2 rounded-lg hover:bg-surface transition-colors shadow-sm"
                >
                  Change Password
                </button>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="pt-8 border-t border-line flex items-center justify-end gap-6 pb-8">
              <Link
                to="/profile"
                className="text-sm font-semibold text-muted hover:text-navy transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="bg-navy hover:bg-black text-white text-sm font-medium px-8 py-3 rounded-full shadow-sm transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed min-w-[140px]"
              >
                {saving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all">
            <div className="px-6 py-4 border-b border-line flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy">
                Change Password
              </h3>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="text-muted hover:text-navy transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-5">
              <div>
                <label htmlFor="field-new-password" className="block text-sm font-bold text-muted mb-1.5">
                  New Password
                </label>
                <input id="field-new-password"
                  type="password"
                  name="password"
                  value={passwordForm.password}
                  onChange={handlePasswordChange}
                  required
                  placeholder="Enter new password"
                  className="w-full bg-surface border border-line rounded-lg px-4 py-3 text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet"
                />

                {/* Password Requirements Checklist */}
                <div className="mt-4 space-y-2">
                  <div
                    className={`flex items-center gap-2 text-xs font-medium transition-colors ${passwordForm.password.length >= 6 ? "text-emerald-600" : "text-muted"}`}
                  >
                    {passwordForm.password.length >= 6 ? (
                      <Check size={16} />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-line" />
                    )}
                    <span>At least 6 characters</span>
                  </div>
                  <div
                    className={`flex items-center gap-2 text-xs font-medium transition-colors ${/[A-Z]/.test(passwordForm.password) ? "text-emerald-600" : "text-muted"}`}
                  >
                    {/[A-Z]/.test(passwordForm.password) ? (
                      <Check size={16} />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-line" />
                    )}
                    <span>At least 1 uppercase letter</span>
                  </div>
                  <div
                    className={`flex items-center gap-2 text-xs font-medium transition-colors ${/[a-z]/.test(passwordForm.password) ? "text-emerald-600" : "text-muted"}`}
                  >
                    {/[a-z]/.test(passwordForm.password) ? (
                      <Check size={16} />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-line" />
                    )}
                    <span>At least 1 lowercase letter</span>
                  </div>
                  <div
                    className={`flex items-center gap-2 text-xs font-medium transition-colors ${/[0-9]/.test(passwordForm.password) ? "text-emerald-600" : "text-muted"}`}
                  >
                    {/[0-9]/.test(passwordForm.password) ? (
                      <Check size={16} />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-line" />
                    )}
                    <span>At least 1 number</span>
                  </div>
                  <div
                    className={`flex items-center gap-2 text-xs font-medium transition-colors ${/[^A-Za-z0-9]/.test(passwordForm.password) ? "text-emerald-600" : "text-muted"}`}
                  >
                    {/[^A-Za-z0-9]/.test(passwordForm.password) ? (
                      <Check size={16} />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-line" />
                    )}
                    <span>At least 1 symbol</span>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="field-confirm-new-password" className="block text-sm font-bold text-muted mb-1.5">
                  Confirm New Password
                </label>
                <input id="field-confirm-new-password"
                  type="password"
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                  placeholder="Confirm new password"
                  className="w-full bg-surface border border-line rounded-lg px-4 py-3 text-sm text-navy outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-violet"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-muted hover:text-navy transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="bg-navy hover:bg-black text-white text-sm font-medium px-6 py-2 rounded-lg shadow-sm transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {passwordSaving ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    "Update Password"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
