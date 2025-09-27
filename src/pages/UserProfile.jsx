UserProfile

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

export default function UserProfile() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch profile from Firestore
  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const docRef = doc(db, "users", user.uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        setFormData(snap.data());
      } else {
        setFormData({});
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg text-gray-500">Please log in to view profile.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg text-gray-500">Loading profile...</p>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const ref = doc(db, "users", user.uid);
      await updateDoc(ref, formData);
      setEditing(false);
      alert("✅ Profile updated successfully!");
    } catch (err) {
      console.error("Update failed:", err);
      alert("❌ Failed to update profile. Please try again.");
    }
  };

  // Map DB fields to labels
  const fields = [
    { key: "name", label: "Full Name" },
    { key: "email", label: "Email" },
    { key: "batch", label: "Batch" },
    { key: "college", label: "College" },
    { key: "collegeName", label: "College Name" },
    { key: "company", label: "Company" },
    { key: "dob", label: "Date of Birth" },
    { key: "gradYear", label: "Graduation Year" },
    { key: "location", label: "Location" },
    { key: "profession", label: "Profession" },
    { key: "registrationNo", label: "Registration Number" },
    { key: "role", label: "Role" },
    { key: "yearToGraduate", label: "Year to Graduate" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white shadow-2xl rounded-2xl w-full max-w-2xl p-8 border border-gray-200"
      >
        <h1 className="text-3xl font-extrabold text-indigo-600 mb-6 text-center">
          User Profile
        </h1>

        {/* Profile Fields */}
        {fields.map(({ key, label }) => (
          <div key={key} className="mb-4">
            <label className="block text-gray-600 font-semibold mb-1">{label}</label>
            {editing ? (
              <input
                type={key === "dob" ? "date" : "text"}
                name={key}
                value={formData[key] || ""}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                disabled={key === "email" || key === "id"} // Email and ID not editable
              />
            ) : (
              <p className="text-gray-800 bg-gray-100 px-4 py-2 rounded-lg">
                {formData[key] || "Not set"}
              </p>
            )}
          </div>
        ))}

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 mt-8">
          {editing ? (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg shadow hover:bg-indigo-700 transition"
              >
                Save
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setEditing(false)}
                className="bg-gray-300 text-gray-800 px-6 py-2 rounded-lg shadow hover:bg-gray-400 transition"
              >
                Cancel
              </motion.button>
            </>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setEditing(true)}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg shadow hover:bg-indigo-700 transition"
            >
              Edit Profile
            </motion.button>
          )}
        </div>
      </motion.div>
    </div>
  );
}