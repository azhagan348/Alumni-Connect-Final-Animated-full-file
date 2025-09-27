// Chat.jsx
import React, { useEffect, useState, useRef } from "react";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { Send, User, Crown, Shield } from "lucide-react";

export default function Chat() {
  const { user, role } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  const roleIcons = {
    admin: <Shield className="w-3 h-3" />,
    alumni: <Crown className="w-3 h-3" />,
    student: <User className="w-3 h-3" />
  };

  const roleColors = {
    admin: "from-red-500 to-pink-500",
    alumni: "from-purple-500 to-blue-500",
    student: "from-green-500 to-teal-500"
  };

  useEffect(() => {
    const q = query(
      collection(db, "chats", "global", "messages"),
      orderBy("timestamp", "asc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMsg.trim() || isSending) return;

    setIsSending(true);
    try {
      await addDoc(collection(db, "chats", "global", "messages"), {
        text: newMsg,
        senderId: user.uid,
        senderName: user.displayName || user.email?.split("@")[0] || "Anonymous",
        role: role || "Member",
        timestamp: serverTimestamp(),
      });
      setNewMsg("");
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-gray-800 border-b border-gray-700 p-4"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
            Global Chat
          </h1>
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${roleColors[role] || 'from-gray-500 to-gray-600'}`} />
            {role} • {user?.email}
          </div>
        </div>
      </motion.div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence>
          {messages.map((msg, index) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className={`flex ${msg.senderId === user.uid ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md rounded-2xl p-4 relative ${
                  msg.senderId === user.uid
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-br-none'
                    : 'bg-gray-700 text-white rounded-bl-none'
                }`}
              >
                {/* Sender Info */}
                <div className={`flex items-center gap-2 mb-1 ${msg.senderId === user.uid ? 'justify-end' : 'justify-start'}`}>
                  <div className="flex items-center gap-1 text-xs opacity-80">
                    {roleIcons[msg.role]}
                    <span className="font-medium">{msg.senderName}</span>
                    <span className="text-gray-300">({msg.role})</span>
                  </div>
                </div>

                {/* Message Text */}
                <p className="text-sm leading-relaxed">{msg.text}</p>

                {/* Timestamp */}
                <div className={`text-xs opacity-60 mt-2 ${msg.senderId === user.uid ? 'text-right' : 'text-left'}`}>
                  {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString() : 'Just now'}
                </div>

                {/* Tail */}
                <div
                  className={`absolute bottom-0 w-4 h-4 ${
                    msg.senderId === user.uid
                      ? 'right-0 translate-x-1/2 bg-gradient-to-r from-blue-600 to-purple-600'
                      : 'left-0 -translate-x-1/2 bg-gray-700'
                  }`}
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <motion.form
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        onSubmit={sendMessage}
        className="p-4 border-t border-gray-700 bg-gray-800"
      >
        <div className="flex gap-2">
          <input
            className="flex-1 p-4 rounded-xl bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            placeholder="Type your message..."
            disabled={isSending}
          />
          <motion.button
            type="submit"
            disabled={!newMsg.trim() || isSending}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isSending ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
              />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </motion.button>
        </div>
      </motion.form>
    </div>
  );
}