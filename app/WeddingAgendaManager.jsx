"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import jsPDF from "jspdf";
import moment from "moment";

const API_URL = "/api/wedding-agenda";

const emptyActivity = () => ({
  activity: "",
  start_time: "",
  end_time: "",
});

function ActivityAutocomplete({
  value,
  onChange,
  suggestions,
  disabled,
  inputClass,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const listRef = useRef(null);
  const listId = useId();

  const searchValue = value.trim().toLowerCase();

  const filteredSuggestions = searchValue
    ? suggestions
        .filter((name) => name.toLowerCase().startsWith(searchValue))
        .slice(0, 10)
    : [];

  const showSuggestions = isOpen && !disabled && filteredSuggestions.length > 0;

  const selectSuggestion = (name) => {
    onChange(name);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  // Keep the highlighted suggestion visible when using arrow keys.
  useEffect(() => {
    if (!showSuggestions || highlightedIndex < 0) {
      return;
    }

    const selectedItem = listRef.current?.children[highlightedIndex];

    selectedItem?.scrollIntoView({
      block: "nearest",
    });
  }, [highlightedIndex, showSuggestions]);

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      setHighlightedIndex(-1);
      return;
    }

    if (!filteredSuggestions.length) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);

      setHighlightedIndex((current) =>
        current >= filteredSuggestions.length - 1 ? 0 : current + 1,
      );

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);

      setHighlightedIndex((current) =>
        current <= 0 ? filteredSuggestions.length - 1 : current - 1,
      );

      return;
    }

    if (
      event.key === "Enter" &&
      showSuggestions &&
      highlightedIndex >= 0 &&
      filteredSuggestions[highlightedIndex]
    ) {
      event.preventDefault();

      selectSuggestion(filteredSuggestions[highlightedIndex]);
    }
  };

  return (
    <div className="relative w-full min-w-0">
      <input
        type="text"
        role="combobox"
        aria-label="Activity"
        aria-autocomplete="list"
        aria-expanded={showSuggestions}
        aria-controls={showSuggestions ? listId : undefined}
        aria-activedescendant={
          showSuggestions && highlightedIndex >= 0
            ? `${listId}-${highlightedIndex}`
            : undefined
        }
        autoComplete="off"
        disabled={disabled}
        maxLength={300}
        value={value}
        placeholder="e.g. Poruwa ceremony"
        onChange={(event) => {
          onChange(event.target.value);
          setIsOpen(true);
          setHighlightedIndex(-1);
        }}
        onFocus={() => {
          setIsOpen(true);
          setHighlightedIndex(-1);
        }}
        onBlur={() => {
          setIsOpen(false);
          setHighlightedIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        className={inputClass}
      />

      {showSuggestions && (
        <div
          className="absolute left-0 right-0 top-full mt-1 z-50
                     bg-white border border-fuchsia-100
                     rounded-xl shadow-xl overflow-hidden"
        >
          <div
            className="px-3 py-2 text-[10px] font-black
                          uppercase tracking-wider text-gray-400
                          bg-gray-50 border-b border-gray-100"
          >
            Suggested Activities
          </div>

          <div
            ref={listRef}
            id={listId}
            role="listbox"
            className="max-h-52 overflow-y-auto p-1"
          >
            {filteredSuggestions.map((name, index) => (
              <div
                key={name}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={highlightedIndex === index}
                onMouseEnter={() => setHighlightedIndex(index)}
                onMouseDown={(event) => {
                  event.preventDefault();
                }}
                onClick={() => selectSuggestion(name)}
                className={`px-3 py-2.5 rounded-lg text-sm
                            cursor-pointer transition-colors
                            break-words ${
                              highlightedIndex === index
                                ? "bg-fuchsia-100 text-fuchsia-950 font-bold"
                                : "text-gray-700 hover:bg-fuchsia-50"
                            }`}
              >
                {name}
              </div>
            ))}
          </div>

          <div
            className="px-3 py-2 text-[10px] text-gray-400
                          border-t border-gray-100"
          >
            ↑ ↓ Navigate · Enter to select · Esc to close
          </div>
        </div>
      )}
    </div>
  );
}

export default function WeddingAgendaManager({ weddings, notify }) {
  const [weddingId, setWeddingId] = useState("");
  const [weddingDay, setWeddingDay] = useState(1);
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [activitySuggestions, setActivitySuggestions] = useState([]);

  const dropdownRef = useRef(null);

  const selectedWedding = weddings.find(
    (item) => String(item.id) === String(weddingId),
  );

  const filteredWeddings = weddings.filter((item) =>
    `${item.couple_name || ""} ${item.wedding_date || ""} ${item.hotel || ""}`
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );

  const weddingDate =
    weddingDay === 2
      ? selectedWedding?.wedding_date_2
      : selectedWedding?.wedding_date;

  const weddingHotel =
    weddingDay === 2 ? selectedWedding?.hotel_2 : selectedWedding?.hotel;

  const busy = loading || saving || downloading;

  // Load the shared activity name library.
  useEffect(() => {
    const controller = new AbortController();

    const loadActivitySuggestions = async () => {
      try {
        const res = await fetch(`${API_URL}?action=suggestions`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const json = await res.json();

        if (
          res.ok &&
          json.success &&
          Array.isArray(json.suggestions) &&
          !controller.signal.aborted
        ) {
          setActivitySuggestions(json.suggestions);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Unable to load activity suggestions:", error);
        }
      }
    };

    loadActivitySuggestions();

    return () => controller.abort();
  }, []);

  // Close the wedding dropdown when clicking outside.
  useEffect(() => {
    const handleOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);

    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Warn before refreshing or closing with unsaved changes.
  useEffect(() => {
    if (!dirty) return;

    const handler = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handler);

    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // Load the selected wedding's saved agenda.
  useEffect(() => {
    if (!weddingId) return;

    const controller = new AbortController();

    const loadAgenda = async () => {
      setLoading(true);
      setLoaded(false);
      setActivities([]);
      setDirty(false);

      try {
        const res = await fetch(
          `${API_URL}?inquiry_id=${weddingId}&wedding_day=${weddingDay}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const json = await res.json();

        if (!res.ok || !json.success || !Array.isArray(json.activities)) {
          throw new Error("Unable to load agenda");
        }

        if (!controller.signal.aborted) {
          setActivities(json.activities);
          setLoaded(true);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
          setLoaded(false);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadAgenda();

    return () => controller.abort();
  }, [weddingId, weddingDay, reloadKey]);

  const confirmDiscard = () =>
    !dirty ||
    window.confirm("You have unsaved changes. Discard these changes?");

  const selectWedding = (wedding) => {
    if (busy) return;

    if (String(wedding.id) === weddingId) {
      setDropdownOpen(false);
      return;
    }

    if (!confirmDiscard()) return;

    setLoaded(false);
    setActivities([]);
    setDirty(false);
    setWeddingId(String(wedding.id));
    setWeddingDay(1);
    setSearch("");
    setDropdownOpen(false);
  };

  const selectDay = (day) => {
    if (busy || day === weddingDay) return;
    if (!confirmDiscard()) return;

    setLoaded(false);
    setActivities([]);
    setDirty(false);
    setWeddingDay(day);
  };

  const addActivity = () => {
    setActivities((current) => [...current, emptyActivity()]);
    setDirty(true);
  };

  const updateActivity = (index, key, value) => {
    setActivities((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    );
    setDirty(true);
  };

  const removeActivity = (index) => {
    if (!window.confirm("Remove this agenda activity?")) {
      return;
    }

    setActivities((current) => current.filter((_, i) => i !== index));
    setDirty(true);
  };

  const moveActivity = (index, direction) => {
    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= activities.length) {
      return;
    }

    setActivities((current) => {
      const updated = [...current];

      [updated[index], updated[nextIndex]] = [
        updated[nextIndex],
        updated[index],
      ];

      return updated;
    });

    setDirty(true);
  };

  const validateActivities = () => {
    if (
      activities.some(
        (item) =>
          !item.activity.trim() ||
          !item.start_time ||
          item.activity.trim().length > 300,
      )
    ) {
      notify(
        "Please enter an activity and start time for every row.",
        "delete",
      );

      return false;
    }

    return true;
  };

  const saveAgenda = async () => {
    if (!selectedWedding || !loaded || busy) return;
    if (!validateActivities()) return;

    if (
      activities.length === 0 &&
      !window.confirm("Save this agenda with no activities?")
    ) {
      return;
    }

    setSaving(true);

    try {
      const res = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inquiry_id: Number(weddingId),
          wedding_day: weddingDay,
          activities,
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error("Unable to save agenda");
      }

      // Refresh the activity library after saving.
      if (Array.isArray(json.suggestions)) {
        setActivitySuggestions(json.suggestions);
      } else {
        console.warn(
          "Agenda saved, but the activity library was not refreshed.",
        );
      }

      setDirty(false);

      notify("Wedding agenda saved successfully!", "success");
    } catch (error) {
      console.error(error);
      notify("Unable to save wedding agenda.", "delete");
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (time) => {
    if (!time) return "";

    return moment(time, "HH:mm", true).format("h:mm A");
  };

  const formatActivityTime = (item) => {
    const start = formatTime(item.start_time);
    const end = formatTime(item.end_time);

    return end ? `${start} – ${end}` : start;
  };

  // Convert the supplied WebP logo into PNG for jsPDF.
  const loadLogo = async () => {
    const image = new Image();

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = "/wedding-agenda-logo.png";
    });

    const canvas = document.createElement("canvas");

    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const ctx = canvas.getContext("2d");

    ctx.drawImage(image, 0, 0);

    return canvas.toDataURL("image/png");
  };

  const downloadAgendaPDF = async () => {
    if (!selectedWedding || !loaded || !activities.length || busy) {
      return;
    }

    if (!validateActivities()) return;

    setDownloading(true);

    try {
      const logo = await loadLogo();

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 14.5;
      const right = pageWidth - margin;
      const tableWidth = pageWidth - margin * 2;

      const gold = "#A58049";
      const dark = "#2F2927";
      const light = "#F8F3F0";
      const border = "#DED6CD";

      let y = 0;

      const drawHeader = () => {
        pdf.setFillColor("#FFFFFF");
        pdf.rect(0, 0, pageWidth, pageHeight, "F");

        // Gold top border.
        pdf.setFillColor(gold);
        pdf.rect(0, 0, pageWidth, 2.5, "F");

        // Official company logo.
        pdf.addImage(logo, "PNG", 9, 5, 57, 57);

        // Wedding agenda title.
        pdf.setTextColor(dark);
        pdf.setFont("times", "normal");
        pdf.setFontSize(30);

        pdf.text("Wedding Agenda", right, 23, {
          align: "right",
        });

        // Couple name.
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(15);

        const coupleLines = pdf.splitTextToSize(
          selectedWedding.couple_name || "",
          120,
        );

        pdf.text(coupleLines, right, 32, {
          align: "right",
        });

        let detailY = 32 + (coupleLines.length - 1) * 6;

        // Wedding date.
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);

        const dateText = weddingDate
          ? moment(weddingDate).format("dddd, DD MMMM YYYY")
          : "Date not set";

        detailY += 8;

        pdf.text(dateText, right, detailY, {
          align: "right",
        });

        // Wedding venue.
        const hotelLines = pdf.splitTextToSize(
          weddingHotel || "Venue not set",
          120,
        );

        detailY += 6;

        pdf.text(hotelLines, right, detailY, {
          align: "right",
        });

        detailY += (hotelLines.length - 1) * 5;

        const dividerY = Math.max(53.5, detailY + 7);

        pdf.setDrawColor(gold);
        pdf.setLineWidth(0.35);
        pdf.line(margin, dividerY, right, dividerY);

        // Activity and time table header.
        const tableY = dividerY + 6.5;

        pdf.setFillColor(dark);
        pdf.rect(margin, tableY, tableWidth, 10, "F");

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.setTextColor("#FFFFFF");

        pdf.text("ACTIVITY", margin + 4.5, tableY + 6.5);

        pdf.text("TIME", right - 4.5, tableY + 6.5, {
          align: "right",
        });

        y = tableY + 10;
      };

      const drawWatermark = () => {
        pdf.saveGraphicsState();

        pdf.setGState(
          new pdf.GState({
            opacity: 0.12,
          }),
        );

        pdf.setFont("times", "normal");
        pdf.setFontSize(34);
        pdf.setTextColor(gold);

        pdf.text(
          "Chathu Wedding Planners",
          pageWidth / 2,
          pageHeight / 2 + 22,
          {
            align: "center",
            angle: 40,
          },
        );

        pdf.restoreGraphicsState();
      };

      const drawFooter = () => {
        pdf.setDrawColor(border);
        pdf.setLineWidth(0.3);

        pdf.line(margin, 280, right, 280);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);
        pdf.setTextColor(gold);

        pdf.text("CHATHU WEDDING PLANNERS", margin, 286);

        pdf.text("chathuweddingplanners.com", right, 286, {
          align: "right",
        });
      };

      drawHeader();

      activities.forEach((item, index) => {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);

        const activityLines = pdf.splitTextToSize(item.activity, 113);

        const rowHeight = Math.max(13.4, activityLines.length * 5 + 6);

        // Create another page if activities exceed A4 height.
        if (y + rowHeight > 272) {
          drawWatermark();
          drawFooter();

          pdf.addPage();

          drawHeader();
        }

        // Alternating row background.
        pdf.setFillColor(index % 2 === 0 ? light : "#FFFFFF");

        pdf.rect(margin, y, tableWidth, rowHeight, "F");

        pdf.setDrawColor(border);
        pdf.setLineWidth(0.15);

        pdf.line(margin, y + rowHeight, right, y + rowHeight);

        // Activity name.
        pdf.setTextColor(dark);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);

        const activityY =
          y + rowHeight / 2 - ((activityLines.length - 1) * 5) / 2 + 1.3;

        pdf.text(activityLines, margin + 4.5, activityY);

        // Activity time.
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10.5);

        pdf.text(
          formatActivityTime(item),
          right - 4.5,
          y + rowHeight / 2 + 1.3,
          {
            align: "right",
          },
        );

        y += rowHeight;
      });

      drawWatermark();
      drawFooter();

      const safeName = String(selectedWedding.couple_name || "Wedding")
        .replace(/[<>:"/\\|?*]/g, "")
        .replace(/\s+/g, "_");

      pdf.save(`${safeName}_Day_${weddingDay}_Wedding_Agenda.pdf`);

      notify("Wedding agenda PDF downloaded successfully!", "success");
    } catch (error) {
      console.error("Agenda PDF error:", error);

      notify("Unable to download wedding agenda PDF.", "delete");
    } finally {
      setDownloading(false);
    }
  };

  const inputClass =
    "w-full min-w-0 p-3 border border-gray-200 rounded-xl bg-white text-sm outline-none focus:ring-2 focus:ring-fuchsia-200";

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* PAGE HEADER */}
      <div className="bg-white rounded-3xl border border-fuchsia-100 shadow-sm p-5 md:p-6">
        <h2 className="text-xl md:text-2xl font-black text-fuchsia-950">
          📅 Wedding Agenda
        </h2>

        <p className="text-sm text-gray-500 mt-2">
          Create, manage and download personalized wedding day agendas.
        </p>
      </div>

      {/* WEDDING SELECTION */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
        <label className="block text-xs font-black uppercase tracking-wide text-fuchsia-900 mb-3">
          Select Wedding
        </label>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            disabled={busy}
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-full text-left p-4 rounded-xl border border-gray-200 bg-gray-50 font-bold text-sm"
          >
            {selectedWedding
              ? `${selectedWedding.couple_name} — ${selectedWedding.wedding_date || ""}`
              : "Select a wedding..."}
            <span className="float-right">⌄</span>
          </button>

          {dropdownOpen && (
            <div className="absolute z-40 w-full mt-2 p-3 rounded-2xl border border-gray-200 bg-white shadow-xl">
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search couple, date or hotel..."
                className={inputClass}
              />

              <div className="max-h-64 overflow-y-auto mt-2">
                {filteredWeddings.map((wedding) => (
                  <button
                    type="button"
                    key={wedding.id}
                    onClick={() => selectWedding(wedding)}
                    className="w-full text-left p-3 rounded-xl hover:bg-fuchsia-50"
                  >
                    <div className="font-bold text-sm text-gray-800">
                      {wedding.couple_name}
                    </div>

                    <div className="text-xs text-gray-500 mt-1">
                      {wedding.wedding_date} · {wedding.hotel}
                    </div>
                  </button>
                ))}

                {!filteredWeddings.length && (
                  <p className="p-4 text-sm text-gray-500">
                    No weddings found.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {selectedWedding?.wedding_date_2 && (
          <div className="flex gap-2 mt-4">
            {[1, 2].map((day) => (
              <button
                type="button"
                key={day}
                disabled={busy}
                onClick={() => selectDay(day)}
                className={`px-5 py-2 rounded-xl text-sm font-bold ${
                  weddingDay === day
                    ? "bg-fuchsia-900 text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                Day {day}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SELECTED WEDDING DETAILS */}
      {selectedWedding && (
        <div className="bg-gradient-to-r from-fuchsia-950 to-fuchsia-800 text-white rounded-3xl p-5">
          <h3 className="text-xl font-black">{selectedWedding.couple_name}</h3>

          <p className="text-sm mt-2 opacity-90">
            📅 {weddingDate || "Date not set"}
          </p>

          <p className="text-sm mt-1 opacity-90">
            🏨 {weddingHotel || "Venue not set"}
          </p>

          <p className="text-xs mt-3 opacity-80">
            Wedding Agenda
            {selectedWedding?.wedding_date_2 ? ` · Day ${weddingDay}` : ""}
          </p>
        </div>
      )}

      {loading && (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-500">
          Loading wedding agenda...
        </div>
      )}

      {selectedWedding && !loading && !loaded && (
        <div className="bg-rose-50 rounded-2xl p-5 text-rose-700">
          Unable to load the wedding agenda.
          <button
            type="button"
            onClick={() => setReloadKey((value) => value + 1)}
            className="ml-3 underline font-bold"
          >
            Retry
          </button>
        </div>
      )}

      {/* AGENDA EDITOR */}
      {selectedWedding && loaded && !loading && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-4 md:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-black text-fuchsia-950 text-lg">
                Agenda Activities
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                {activities.length} activities
                {dirty ? " · Unsaved changes" : ""}
              </p>
            </div>
          </div>

          {!activities.length && (
            <div className="text-center p-10 border-2 border-dashed border-gray-200 rounded-2xl text-gray-500 text-sm">
              No activities added yet. Click Add Activity to create the wedding
              agenda.
            </div>
          )}

          {activities.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-1 md:grid-cols-[35px_minmax(0,1fr)_135px_135px_110px] items-end gap-3 bg-gray-50 rounded-2xl p-3"
            >
              <div className="font-black text-fuchsia-900 py-3">
                {index + 1}.
              </div>

              <div className="min-w-0">
                <label className="text-xs font-bold text-gray-500">
                  Activity
                </label>

                <ActivityAutocomplete
                  value={item.activity}
                  onChange={(value) => updateActivity(index, "activity", value)}
                  suggestions={activitySuggestions}
                  disabled={busy}
                  inputClass={inputClass}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500">
                  Start Time
                </label>

                <input
                  type="time"
                  disabled={busy}
                  value={item.start_time}
                  onChange={(e) =>
                    updateActivity(index, "start_time", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500">
                  End Time (Optional)
                </label>

                <input
                  type="time"
                  disabled={busy}
                  value={item.end_time}
                  onChange={(e) =>
                    updateActivity(index, "end_time", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div className="flex gap-1 pb-1">
                <button
                  type="button"
                  title="Move up"
                  disabled={busy || index === 0}
                  onClick={() => moveActivity(index, -1)}
                  className="bg-white border rounded-lg px-3 py-2 disabled:opacity-30"
                >
                  ↑
                </button>

                <button
                  type="button"
                  title="Move down"
                  disabled={busy || index === activities.length - 1}
                  onClick={() => moveActivity(index, 1)}
                  className="bg-white border rounded-lg px-3 py-2 disabled:opacity-30"
                >
                  ↓
                </button>

                <button
                  type="button"
                  title="Remove activity"
                  disabled={busy}
                  onClick={() => removeActivity(index)}
                  className="bg-rose-100 text-rose-700 rounded-lg px-3 py-2"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}

          <div className="flex justify-start pt-2">
            <button
              type="button"
              disabled={busy || activities.length >= 200}
              onClick={addActivity}
              className="bg-fuchsia-900 text-white px-4 py-3 rounded-xl font-bold text-sm disabled:opacity-50"
            >
              + Add Activity
            </button>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              disabled={busy || !dirty}
              onClick={saveAgenda}
              className="px-5 py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm disabled:opacity-40"
            >
              {saving ? "Saving..." : "💾 Save Agenda"}
            </button>

            <button
              type="button"
              disabled={busy || !activities.length || dirty}
              onClick={downloadAgendaPDF}
              className="px-5 py-3 rounded-xl bg-fuchsia-950 text-white font-bold text-sm disabled:opacity-40"
            >
              {downloading ? "Generating PDF..." : "📄 Download PDF"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
