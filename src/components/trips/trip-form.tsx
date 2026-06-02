"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { tripSchema, type TripInput } from "@/lib/validation";

export function TripForm({ initialValues }: { initialValues?: Partial<TripInput> }) {
  const form = useForm<TripInput>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      description: initialValues?.description ?? "",
      bannerUrl: initialValues?.bannerUrl ?? null,
      location: initialValues?.location ?? "",
      startDate: initialValues?.startDate ?? null,
      endDate: initialValues?.endDate ?? null,
      defaultCurrency: initialValues?.defaultCurrency ?? "INR",
    },
  });

  async function onSubmit(values: TripInput) {
    const response = await fetch("/api/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) return toast.error("Could not save trip");
    toast.success("Trip saved");
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
      <div className="space-y-2">
        <Label htmlFor="name">Trip name</Label>
        <Input id="name" {...form.register("name")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" {...form.register("location")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="defaultCurrency">Currency</Label>
          <Input id="defaultCurrency" {...form.register("defaultCurrency")} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startDate">Start date</Label>
          <Input id="startDate" type="date" {...form.register("startDate")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate">End date</Label>
          <Input id="endDate" type="date" {...form.register("endDate")} />
        </div>
      </div>
      <Button disabled={form.formState.isSubmitting}>Save trip</Button>
    </form>
  );
}
