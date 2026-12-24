"use client";
import { useEffect, useState } from "react";
import PriceGuideAccessManager from "./PriceGuideAccessManager";
const API = "/api/price-guide";
const blank = {
  name: "",
  subtitle: "",
  description: "",
  price: null,
  offer_price: null,
  features: [],
  display_order: 1,
  show_price: true,
  is_published: false,
};
const field = "w-full rounded-xl border border-gray-200 p-3 font-normal";
async function request(url, options = {}) {
  const res = await fetch(url, {
    credentials: "same-origin",
    cache: "no-store",
    ...options,
  });
  const data = await res.json();
  if (!res.ok)
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : `Request failed (${res.status})`,
    );
  return data;
}
export default function PriceGuideManager({ startAppLoading, stopAppLoading }) {
  const [items, setItems] = useState([]),
    [draft, setDraft] = useState(null),
    [busy, setBusy] = useState(true),
    [dirty, setDirty] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    let cancelled = false;
    request(API)
      .then((d) => {
        if (!cancelled) setItems(d.packages);
      })
      .catch((e) => {
        if (!cancelled) setMessage(e.message);
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const select = (p) => {
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    setDraft(p);
    setDirty(false);
    setMessage("");
  };
  const edit = (k, v) => {
    setDraft((p) => ({ ...p, [k]: v }));
    setDirty(true);
  };
  const save = async () => {
    if (busy || !draft || !draft.name.trim()) return;

    setBusy(true);
    setMessage("");
    startAppLoading();

    try {
      const payload = {
        ...draft,
        features: draft.features.map((x) => x.trim()).filter(Boolean),
      };

      const result = await request(
        draft.id ? `${API}?id=${encodeURIComponent(draft.id)}` : API,
        {
          method: draft.id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      setDirty(false);
      setDraft({ ...payload, id: result.id });

      const d = await request(API);

      setItems(d.packages);
      setDraft(d.packages.find((p) => p.id === result.id) || null);
      setMessage("Saved successfully.");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
      stopAppLoading();
    }
  };
  const archive = async () => {
    if (
      !draft?.id ||
      !window.confirm("Archive this package and remove it from the website?")
    )
      return;
    setBusy(true);
    try {
      await request(`${API}?id=${encodeURIComponent(draft.id)}`, {
        method: "DELETE",
      });
      setDraft(null);
      setDirty(false);
      setItems((await request(API)).packages);
      setMessage("Package archived.");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-fuchsia-950">
            Price Guide Management
          </h1>
          <p className="text-sm text-gray-500">
            Manage website packages independently of PDF brochures.
          </p>
        </div>
        <button
          disabled={busy}
          onClick={() =>
            select({
              ...blank,
              display_order:
                Math.max(0, ...items.map((p) => p.display_order)) + 1,
            })
          }
          className="rounded-xl bg-fuchsia-800 px-5 py-3 text-white font-bold"
        >
          Add Package
        </button>
      </div>

      <PriceGuideAccessManager disabled={busy || dirty} />

      {message && (
        <p role="status" className="rounded-xl bg-white p-3">
          {message}
        </p>
      )}
      {dirty && (
        <p className="text-amber-700">
          Unsaved changes. Save before leaving this page.
        </p>
      )}
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-3">
          {items.map((p) => (
            <button
              key={p.id}
              disabled={busy}
              onClick={() => select(p)}
              className={`block w-full text-left rounded-2xl border bg-white p-4 ${draft?.id === p.id ? "border-fuchsia-700" : "border-gray-200"}`}
            >
              <strong>{p.name}</strong>
              <p className="text-sm">
                {p.show_price && p.price !== null
                  ? `LKR ${p.price.toLocaleString()}`
                  : "Upon Inquiry"}{" "}
                · {p.is_published ? "Published" : "Hidden"}
              </p>
            </button>
          ))}
        </div>
        {draft && (
          <div className="xl:col-span-2 rounded-3xl bg-white p-5 space-y-4">
            <fieldset disabled={busy} className="space-y-4">
              {[
                ["name", "Package name"],
                ["subtitle", "Subtitle"],
              ].map(([k, label]) => (
                <label key={k} className="block font-semibold">
                  {label}
                  <input
                    className={field}
                    value={draft[k]}
                    onChange={(e) => edit(k, e.target.value)}
                  />
                </label>
              ))}
              <label className="block font-semibold">
                Description
                <textarea
                  className={field}
                  rows={4}
                  value={draft.description}
                  onChange={(e) => edit("description", e.target.value)}
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["price", "Regular price (LKR)"],
                  ["offer_price", "Offer price (optional)"],
                ].map(([k, label]) => (
                  <label key={k} className="block font-semibold">
                    {label}
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className={field}
                      value={draft[k] ?? ""}
                      onChange={(e) =>
                        edit(
                          k,
                          e.target.value === "" ? null : Number(e.target.value),
                        )
                      }
                    />
                  </label>
                ))}
              </div>
              <label className="block font-semibold">
                Inclusions (one per line)
                <textarea
                  className={field}
                  rows={10}
                  value={draft.features.join("\n")}
                  onChange={(e) => edit("features", e.target.value.split("\n"))}
                />
              </label>
              <label className="block font-semibold">
                Display order
                <input
                  type="number"
                  min="1"
                  step="1"
                  className={field}
                  value={draft.display_order}
                  onChange={(e) =>
                    edit("display_order", Number(e.target.value))
                  }
                />
              </label>
              <label className="flex gap-2">
                <input
                  type="checkbox"
                  checked={draft.show_price}
                  onChange={(e) => edit("show_price", e.target.checked)}
                />{" "}
                Show price
              </label>
              <label className="flex gap-2">
                <input
                  type="checkbox"
                  checked={draft.is_published}
                  onChange={(e) => edit("is_published", e.target.checked)}
                />{" "}
                Published on website
              </label>
              <div className="rounded-xl bg-[#f8f3f0] p-4 text-[#2f2927]">
                <p className="text-xs">Price preview</p>
                <strong>
                  {!draft.show_price || draft.price === null
                    ? "Upon Inquiry"
                    : draft.offer_price !== null
                      ? `LKR ${draft.offer_price.toLocaleString()} (regular LKR ${draft.price.toLocaleString()})`
                      : `LKR ${draft.price.toLocaleString()}`}
                </strong>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={save}
                  disabled={busy || !draft.name.trim()}
                  className="rounded-xl bg-fuchsia-800 hover:bg-fuchsia-950 px-5 py-3 text-white font-bold transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-fuchsia-800"
                >
                  Save Changes
                </button>
                {draft.id && (
                  <button
                    onClick={archive}
                    className="rounded-xl border border-red-300 px-5 py-3 text-red-700"
                  >
                    Archive
                  </button>
                )}
              </div>
            </fieldset>
          </div>
        )}
      </div>
    </div>
  );
}
