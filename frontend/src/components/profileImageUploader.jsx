import { useState, useRef } from "react";
import api from "../api/axios";
import { toast } from "react-toastify";
import "../styles/profileImageUploader.css";
import defaultAvatar from "../assets/default-avatar.png.webp";

const BACKEND_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ProfileImageUploader({ image, setImage }) {
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const selectImage = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    // Validate file type
    if (!selected.type.startsWith("image/")) {
      toast.error("❌ Please select a valid image file");
      return;
    }

    // Validate file size (max 5MB)
    if (selected.size > 5 * 1024 * 1024) {
      toast.error("❌ Image size must be less than 5MB");
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const saveImage = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("profileImage", file);

    setUploading(true);
    try {
      const { data } = await api.put(
        "/student/upload-image",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      setImage(`${BACKEND_URL}${data.profileImage}`);
      setPreview(null);
      setFile(null);
      toast.success("✅ Profile image uploaded successfully");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "❌ Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const confirmCancel = () => {
    setPreview(null);
    setFile(null);
  };

  const imageUrl = preview
    ? preview
    : image
    ? image
    : defaultAvatar;

  return (
    <div className="profile-uploader-wrapper">
      <div className="profile-image-frame">
        <img
          src={imageUrl}
          alt="Profile"
          className="profile-image-display"
          onError={(e) => (e.target.src = defaultAvatar)}
        />
        {preview && <div className="preview-badge">Preview</div>}
      </div>

      <div className="upload-controls">
        <label htmlFor="image-input" className="upload-label">
          <span className="camera-icon">📷</span>
          <span className="upload-text">
            {preview ? "Change" : "Upload Photo"}
          </span>
        </label>
        <input
          ref={fileInputRef}
          id="image-input"
          type="file"
          accept="image/*"
          onChange={selectImage}
          className="file-input-hidden"
        />

        {preview && (
          <div className="preview-actions">
            <button
              onClick={saveImage}
              disabled={uploading}
              className="btn-save"
            >
              {uploading ? "Uploading..." : "✓ Save"}
            </button>
            <button
              onClick={confirmCancel}
              disabled={uploading}
              className="btn-cancel"
            >
              ✕ Cancel
            </button>
          </div>
        )}
      </div>

      {!preview && (
        <p className="upload-hint">Click to upload a profile photo</p>
      )}
    </div>
  );
}
