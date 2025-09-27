import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { ExternalLink, X } from "lucide-react";

export default function Events() {
  const { role } = useAuth();
  const [events, setEvents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("");
  const [form, setForm] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showImageConverter, setShowImageConverter] = useState(false);
  const [converterLoading, setConverterLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [search, selectedType, selectedLocation, selectedDomain, events]);

  async function loadEvents() {
    const q = query(collection(db, "events"));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setEvents(list);
    setFiltered(list);
  }

  const normalize = (val) => (val ? val.toString().toLowerCase().trim() : "");

  function applyFilters() {
    let data = [...events];

    if (search.trim()) {
      const s = normalize(search);
      data = data.filter(
        (e) =>
          normalize(e.title).includes(s) ||
          normalize(e.organizer).includes(s) ||
          normalize(e.type).includes(s) ||
          normalize(e.location).includes(s) ||
          normalize(e.domain).includes(s)
      );
    }

    if (selectedType) {
      const t = normalize(selectedType);
      data = data.filter((e) => normalize(e.type) === t);
    }

    if (selectedLocation) {
      const loc = normalize(selectedLocation);
      data = data.filter((e) => normalize(e.location) === loc);
    }

    if (selectedDomain) {
      const d = normalize(selectedDomain);
      data = data.filter((e) => normalize(e.domain) === d);
    }

    setFiltered(data);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title || !form.date) {
      alert("Title and Date are required!");
      return;
    }

    if (editingId) {
      await updateDoc(doc(db, "events", editingId), form);
    } else {
      const id = form.title.replace(/\s+/g, "-").toLowerCase();
      await setDoc(doc(db, "events", id), form);
    }

    setForm({});
    setEditingId(null);
    setShowModal(false);
    loadEvents();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this event?")) return;
    await deleteDoc(doc(db, "events", id));
    loadEvents();
  }

  const openImageConverter = () => {
    setShowImageConverter(true);
    setConverterLoading(true);
  };

  const closeImageConverter = () => {
    setShowImageConverter(false);
    setConverterLoading(true);
  };

  const eventTypes = [...new Set(events.map((e) => normalize(e.type)).filter(Boolean))];
  const locations = [...new Set(events.map((e) => normalize(e.location)).filter(Boolean))];
  const domains = [...new Set(events.map((e) => normalize(e.domain)).filter(Boolean))];

  return (
    <div className="p-6 animate-fadeIn">
      <h1 className="text-2xl font-bold mb-4">Events</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 items-center animate-fadeIn">
        <input
          type="text"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded w-64 text-black transition-all duration-300 focus:ring-2 focus:ring-blue-400"
        />

        {/* Type filter */}
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="border p-2 rounded text-black transition-all duration-300 hover:shadow"
        >
          <option value="">All Types</option>
          {eventTypes.map((t, i) => (
            <option key={i} value={t}>
              {t}
            </option>
          ))}
        </select>

        {/* Location filter */}
        <select
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
          className="border p-2 rounded text-black transition-all duration-300 hover:shadow"
        >
          <option value="">All Locations</option>
          {locations.map((loc, i) => (
            <option key={i} value={loc}>
              {loc}
            </option>
          ))}
        </select>

        {/* Domain filter */}
        <select
          value={selectedDomain}
          onChange={(e) => setSelectedDomain(e.target.value)}
          className="border p-2 rounded text-black transition-all duration-300 hover:shadow"
        >
          <option value="">All Domains</option>
          {domains.map((d, i) => (
            <option key={i} value={d}>
              {d}
            </option>
          ))}
        </select>

        {/* Reset button */}
        <button
          onClick={() => {
            setSearch("");
            setSelectedType("");
            setSelectedLocation("");
            setSelectedDomain("");
          }}
          className="bg-gray-600 text-white px-3 py-1 rounded transition hover:bg-gray-700"
        >
          Reset Filters
        </button>

        {role === "admin" && (
          <div className="ml-auto flex gap-2">
            {/* <button
              className="bg-gray-600 text-white px-3 py-1 rounded transition hover:bg-gray-700 flex items-center gap-2"
              onClick={openImageConverter}
            >
              <ExternalLink className="w-4 h-4" />
              Get Image URL
            </button> */}
            <button
              className="bg-blue-600 text-white px-3 py-1 rounded transition hover:bg-blue-700"
              onClick={() => {
                setForm({});
                setEditingId(null);
                setShowModal(true);
              }}
                
            >
              + Add Event
            </button>
          </div>
        )}
      </div>

      {/* Events List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((e) => (
          <div
            key={e.id}
            className="border rounded-xl p-6 shadow-lg bg-white text-black 
                       transition-transform transform hover:scale-105 hover:shadow-2xl animate-fadeIn"
          >
            {/* Thumbnail */}
            {e.photoUrl && (
              <img
                src={e.photoUrl}
                alt={e.title}
                className="w-full h-40 object-cover rounded-lg mb-3"
              />
            )}

            <h2 className="text-lg font-bold text-blue-600">{e.title}</h2>
            <p>
              <strong>Date:</strong> {e.date}
            </p>
            <p>
              <strong>Type:</strong> {e.type}
            </p>
            <p>
              <strong>Domain:</strong> {e.domain}
            </p>
            <p>
              <strong>Location:</strong> {e.location}
            </p>
            <p>
              <strong>Organizer:</strong> {e.organizer}
            </p>

            {/* Buttons */}
            <div className="mt-3 flex gap-2">
              <Link
                to={`/events/${e.id}`}
                className="bg-blue-600 text-white px-3 py-1 rounded transition hover:bg-blue-700"
              >
                Read More
              </Link>

              {role === "admin" && (
                <>
                  <button
                    className="bg-yellow-500 px-3 py-1 rounded transition hover:bg-yellow-600"
                    onClick={() => {
                      setForm(e);
                      setEditingId(e.id);
                      setShowModal(true);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="bg-red-500 text-white px-3 py-1 rounded transition hover:bg-red-600"
                    onClick={() => handleDelete(e.id)}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center animate-fadeIn z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-96 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 text-gray-800">
              {editingId ? "Edit Event" : "Add Event"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-2">
              <input
                type="text"
                placeholder="Title"
                value={form.title || ""}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="border p-2 w-full text-black"
                required
              />
              <input
                type="text"
                placeholder="Type"
                value={form.type || ""}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="border p-2 w-full text-black"
              />
              <input
                type="text"
                placeholder="Department"
                value={form.domain || ""}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                className="border p-2 w-full text-black"
              />
              <input
                type="date"
                value={form.date || ""}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="border p-2 w-full text-black"
                required
              />
              <input
                type="text"
                placeholder="Location"
                value={form.location || ""}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="border p-2 w-full text-black"
              />
              <input
                type="text"
                placeholder="Organizer"
                value={form.organizer || ""}
                onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                className="border p-2 w-full text-black"
              />
              
              {/* Photo URL Field with Helper */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Banner URL"
                  value={form.photoUrl || ""}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  className="border p-2 w-full text-black pr-10"
                />
                <button
                  type="button"
                  onClick={openImageConverter}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-600 hover:text-blue-800"
                  title="Open Image URL Converter"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>

              <textarea
                placeholder="Description"
                value={form.description || ""}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="border p-2 w-full text-black"
                rows="3"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1 bg-gray-300 rounded transition hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Converter Modal */}
      {showImageConverter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-6xl h-[80vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Image to URL Converter
              </h3>
              <button
                onClick={closeImageConverter}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition duration-200"
              >
                <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
            </div>

            {/* Loading Indicator */}
            {converterLoading && (
              <div className="flex flex-col items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600 dark:text-gray-300">Loading converter...</p>
              </div>
            )}

            {/* Iframe */}
            <div className="flex-1">
              <iframe
                src="https://www.imagetourl.org/"
                width="100%"
                height="100%"
                style={{ 
                  border: 'none', 
                  borderRadius: '0 0 12px 12px',
                  opacity: converterLoading ? 0 : 1,
                  transition: 'opacity 0.3s ease-in-out'
                }}
                onLoad={() => setConverterLoading(false)}
                title="Image to URL Converter"
                allowFullScreen
                allow="camera *; microphone *"
              />
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-gray-200 dark:border-gray-700 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Powered by <a href="https://www.imagetourl.org/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">imagetourl.org</a>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}