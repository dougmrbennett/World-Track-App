"use client";

import TripForm from "@/components/forms/TripForm";
import Card from "@/components/ui/Card";

export default function NewTripPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Create New Trip</h1>
        <p className="mt-1 text-sm text-gray-500">
          Plan a new trip and track your adventures.
        </p>
      </div>

      <Card className="p-6">
        <TripForm />
      </Card>
    </div>
  );
}
