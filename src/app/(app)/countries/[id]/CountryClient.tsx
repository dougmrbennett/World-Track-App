"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";

interface ShareLinkData {
  id: string;
  token: string;
  revokedAt: string | null;
}

interface CountryClientProps {
  countryId: string;
  isVisited: boolean;
  existingShareLinks: ShareLinkData[];
}

export default function CountryClient({
  countryId,
  isVisited,
  existingShareLinks,
}: CountryClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleVisited = async () => {
    setLoading(true);
    setError(null);

    try {
      if (isVisited) {
        // Find and delete the visit
        const res = await fetch(
          `/api/visits?entityType=country&entityId=${countryId}`,
          { method: "GET" }
        );
        const data = await res.json();
        const visits = data.visits ?? data ?? [];
        const visit = Array.isArray(visits)
          ? visits.find(
              (v: { entityType: string; entityId: string }) =>
                v.entityType === "country" && v.entityId === countryId
            )
          : null;

        if (visit) {
          await fetch(`/api/visits/${visit.id}`, { method: "DELETE" });
        }
      } else {
        await fetch("/api/visits", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            entityType: "country",
            entityId: countryId,
          }),
        });
      }
      router.refresh();
    } catch {
      setError("Failed to update visit status.");
    } finally {
      setLoading(false);
    }
  };

  const createShareLink = async () => {
    setShareLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scopeType: "country",
          scopeId: countryId,
        }),
      });

      if (!res.ok) throw new Error("Failed to create share link");
      router.refresh();
    } catch {
      setError("Failed to create share link.");
    } finally {
      setShareLoading(false);
    }
  };

  const revokeShareLink = async (linkId: string) => {
    setRevoking(linkId);
    setError(null);

    try {
      await fetch(`/api/share/${linkId}`, { method: "DELETE" });
      router.refresh();
    } catch {
      setError("Failed to revoke share link.");
    } finally {
      setRevoking(null);
    }
  };

  const copyLink = (token: string) => {
    const url = `${window.location.origin}/share/${token}`;
    navigator.clipboard.writeText(url);
    setCopied(token);
    setTimeout(() => setCopied(null), 2000);
  };

  const activeLinks = existingShareLinks.filter((sl) => !sl.revokedAt);

  return (
    <>
      {/* Visit toggle card */}
      <Card className="p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Actions</h3>
        <button
          onClick={toggleVisited}
          disabled={loading}
          className={`w-full rounded-lg px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 ${
            isVisited
              ? "bg-red-50 text-red-700 hover:bg-red-100"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {loading
            ? "Updating..."
            : isVisited
              ? "Remove from Visited"
              : "Mark as Visited"}
        </button>

        {error && (
          <p className="mt-2 text-xs text-red-600">{error}</p>
        )}
      </Card>

      {/* Share links card */}
      <Card className="p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">
          Share Links
        </h3>
        <button
          onClick={createShareLink}
          disabled={shareLoading}
          className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          {shareLoading ? "Creating..." : "Create Share Link"}
        </button>

        {activeLinks.length > 0 && (
          <div className="mt-4 space-y-2">
            {activeLinks.map((link) => (
              <div
                key={link.id}
                className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2"
              >
                <code className="flex-1 truncate text-xs text-gray-600">
                  /share/{link.token.slice(0, 8)}...
                </code>
                <button
                  onClick={() => copyLink(link.token)}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  {copied === link.token ? "Copied!" : "Copy"}
                </button>
                <button
                  onClick={() => revokeShareLink(link.id)}
                  disabled={revoking === link.id}
                  className="text-xs text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                >
                  {revoking === link.id ? "..." : "Revoke"}
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
