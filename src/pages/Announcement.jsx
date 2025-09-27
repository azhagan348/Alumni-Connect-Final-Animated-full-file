// Announcement.jsx
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Megaphone, Clock, Users } from "lucide-react";

export default function Announcements() {
  const { user, role, loading } = useAuth();
  const [messages, setMessages] = useState([]);
  const [form, setForm] = useState({ subject: "", body: "", targetRole: "all" });
  const [showModal, setShowModal] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchMessages = async () => {
    try {
      const q = query(collection(db, "notifications"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error("Error fetching announcements:", err);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleFormChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.subject.trim() || !form.body.trim()) {
      setError("Subject and Body are required.");
      return;
    }

    if (!user || role !== "admin") {
      setError("Only admins can perform this action.");
      return;
    }

    setPosting(true);
    try {
      if (editingMessage) {
        await updateDoc(doc(db, "notifications", editingMessage.id), {
          ...form,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "notifications"), {
          ...form,
          createdAt: serverTimestamp(),
        });
      }

      setForm({ subject: "", body: "", targetRole: "all" });
      setEditingMessage(null);
      setShowModal(false);
      fetchMessages();
    } catch (err) {
      console.error("Error saving announcement:", err);
      setError("Failed to save announcement.");
    }
    setPosting(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await deleteDoc(doc(db, "notifications", id));
      fetchMessages();
    } catch (err) {
      console.error("Error deleting announcement:", err);
      alert("Failed to delete announcement.");
    }
  };

  const filteredMessages = messages.filter(msg =>
    msg.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    msg.body.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const roleIcons = {
    all: <Users className="w-4 h-4" />,
    admin: <Megaphone className="w-4 h-4" />,
    student: <Bell className="w-4 h-4" />,
    alumni: <Clock className="w-4 h-4" />
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-64">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"
      />
    </div>
  );

  if (!user) return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center mt-10 text-gray-400"
    >
      Please login to view announcements
    </motion.div>
  );

  return (
    <motion.section
      className="grid gap-6 p-6 max-w-6xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <motion.div
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Megaphone className="w-8 h-8 text-blue-600" />
            Announcements
          </h2>
          <p className="text-gray-600 mt-1">Stay updated with latest news</p>
        </div>

        {role === "admin" && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
            onClick={() => {
              setForm({ subject: "", body: "", targetRole: "all" });
              setEditingMessage(null);
              setShowModal(true);
            }}
          >
            <span>+ Add Announcement</span>
          </motion.button>
        )}
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="relative"
      >
        <input
          type="text"
          placeholder="Search announcements..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-4 pl-12 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 bg-white shadow-sm"
        />
        <Bell className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
      </motion.div>

      {/* Announcement List */}
      <AnimatePresence mode="wait">
        {filteredMessages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-12 text-gray-500"
          >
            <Megaphone className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>No announcements found</p>
          </motion.div>
        ) : (
          <motion.div layout className="grid gap-4">
            {filteredMessages.map((m, index) => (
              <motion.div
                key={m.id}
                className="p-6 border rounded-2xl bg-white shadow-sm hover:shadow-md transition-shadow duration-300"
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                whileHover={{ y: -2, transition: { duration: 0.2 } }}
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-gray-900">{m.subject}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    {roleIcons[m.targetRole]}
                    <span className="capitalize">{m.targetRole}</span>
                  </div>
                </div>
                <p className="text-gray-700 mb-4 leading-relaxed">{m.body}</p>
                <div className="flex justify-between items-center">
                  <p className="text-xs text-gray-500">
                    {m.createdAt?.toDate ? m.createdAt.toDate().toLocaleString() : "Just now"}
                  </p>

                  {role === "admin" && (
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-yellow-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-yellow-600 transition-colors"
                        onClick={() => {
                          setEditingMessage(m);
                          setForm({
                            subject: m.subject,
                            body: m.body,
                            targetRole: m.targetRole,
                          });
                          setShowModal(true);
                        }}
                      >
                        Edit
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-700 transition-colors"
                        onClick={() => handleDelete(m.id)}
                      >
                        Delete
                      </motion.button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
            >
              <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingMessage ? "Edit Announcement" : "Add Announcement"}
                </h2>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 p-3 bg-red-50 rounded-lg"
                  >
                    {error}
                  </motion.p>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    name="subject"
                    value={form.subject}
                    placeholder="Enter subject"
                    onChange={handleFormChange}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    name="body"
                    value={form.body}
                    placeholder="Enter your message"
                    onChange={handleFormChange}
                    rows={4}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Audience
                  </label>
                  <select
                    name="targetRole"
                    value={form.targetRole}
                    onChange={handleFormChange}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  >
                    <option value="all">All Users</option>
                    <option value="admin">Admins Only</option>
                    <option value="student">Students Only</option>
                    <option value="alumni">Alumni Only</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <motion.button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-300 disabled:opacity-50"
                    disabled={posting}
                    whileHover={{ scale: posting ? 1 : 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {posting ? (
                      <div className="flex items-center justify-center gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                        />
                        Saving...
                      </div>
                    ) : (
                      "Save Announcement"
                    )}
                  </motion.button>
                  <motion.button
                    type="button"
                    className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-all duration-300"
                    onClick={() => {
                      setShowModal(false);
                      setEditingMessage(null);
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Cancel
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}