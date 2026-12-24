"use client";

import { useState } from "react";

const ENDPOINT = "/api/price-guide-access";
const OPTIONS = [
  [30, "30 minutes"],
  [60, "1 hour"],
  [120, "2 hours"],
  [360, "6 hours"],
  [1440, "24 hours"],
  [10080, "7 days"],
];

async function issue(kind, duration) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({ kind, duration_minutes: duration }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Unable to generate access.",
    );
  }
  return data.url;
}

export default function PriceGuideAccessManager({ disabled = false }) {
  const [duration, setDuration] = useState(60);
  const [link, setLink] = useState("");
  const [adminLink, setAdminLink] = useState("");
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState("");

  async function generate() {
    if (disabled || busy !== null) return;

    setBusy("client");
    setLink("");
    setMessage("");
    try {
      setLink(await issue("client", duration));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(null);
    }
  }

  async function openAdmin() {
    // Open synchronously so browsers don't block the tab after the API call.
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;
    setBusy("admin");
    setAdminLink("");
    setMessage("");
    try {
      const url = await issue("admin", 60);
      if (popup && !popup.closed) popup.location.replace(url);
      else {
        setAdminLink(url);
        setMessage(
          "Pop-up blocked. Open the admin link below within two minutes.",
        );
      }
    } catch (error) {
      if (popup && !popup.closed) popup.close();
      setMessage(error.message);
    } finally {
      setBusy(null);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setMessage("Client link copied.");
    } catch {
      setMessage("Copy the link manually from the field.");
    }
  }

  return (
    <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-fuchsia-950">
            Price Guide Access
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Generate temporary client links, or open the guide yourself.
          </p>
        </div>
        <button
          type="button"
          disabled={busy !== null}
          onClick={openAdmin}
          className="rounded-xl border border-fuchsia-800 px-4 py-3 text-sm font-bold text-fuchsia-800 disabled:opacity-50"
        >
          {busy === "admin" ? "Opening..." : "View Price Guide"}
        </button>
        {adminLink && (
          <a
            href={adminLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-bold text-fuchsia-800 underline"
          >
            Open admin access
          </a>
        )}
      </div>
      <div className="border-t border-gray-100 pt-4">
        <label
          className="block text-sm font-semibold text-gray-700"
          htmlFor="guide-duration"
        >
          Client access duration
        </label>
        <div className="mt-2 flex flex-wrap gap-3">
          <select
            id="guide-duration"
            value={duration}
            disabled={busy !== null}
            onChange={(e) => {
              setDuration(Number(e.target.value));
              setLink("");
              setMessage("");
            }}
            className="rounded-xl border border-gray-200 bg-white p-3 text-sm"
          >
            {OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={busy !== null || disabled}
            onClick={generate}
            className="rounded-xl bg-fuchsia-800 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            {busy === "client" ? "Generating..." : "Generate Access Link"}
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Package prices and details are locked when the link is generated.
          Future package changes will not affect this link.
        </p>

        <p className="mt-1 text-xs text-gray-500">
          The link must be activated within 24 hours. The selected duration
          starts when the client presses View Price Guide.
        </p>

        {disabled && (
          <p className="mt-2 text-xs font-semibold text-amber-700">
            Complete or save your package changes before generating a client
            link.
          </p>
        )}
      </div>
      {link && (
        <div className="space-y-2 rounded-xl bg-gray-50 p-3">
          <label
            htmlFor="guide-client-link"
            className="block text-xs font-semibold text-gray-600"
          >
            Client link
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="guide-client-link"
              readOnly
              value={link}
              onFocus={(e) => e.currentTarget.select()}
              className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white p-2 text-sm"
            />
            <button
              type="button"
              onClick={copy}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-bold"
            >
              Copy Link
            </button>
          </div>
        </div>
      )}
      {message && (
        <p role="status" className="text-sm text-gray-700">
          {message}
        </p>
      )}
    </section>
  );
}
