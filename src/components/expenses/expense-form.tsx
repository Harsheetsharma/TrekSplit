"use client";

import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, ReceiptText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { expenseSchema, type ExpenseInput } from "@/lib/validation";
import type { TripMember } from "@/types/domain";

export function ExpenseForm({ tripId, members }: { tripId: string; members: TripMember[] }) {
  const form = useForm<ExpenseInput>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: "",
      amount: 0,
      currency: "INR",
      category: "food",
      expenseDate: new Date().toISOString().slice(0, 10),
      paidByMemberId: members[0]?.id ?? "",
      splitMode: "equal",
      tags: [],
      participants: members.map((member) => ({ memberId: member.id })),
    },
  });
  const participants = useFieldArray({ control: form.control, name: "participants" });

  async function onSubmit(values: ExpenseInput) {
    const response = await fetch(`/api/trips/${tripId}/expenses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) return toast.error("Expense could not be created");
    toast.success("Expense added");
  }

  async function scanReceipt(file: File) {
    const formData = new FormData();
    formData.set("receipt", file);
    const response = await fetch("/api/ocr", { method: "POST", body: formData });
    const data = await response.json();
    if (data.amount) form.setValue("amount", data.amount);
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" {...form.register("title")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Input type="number" step="0.01" {...form.register("amount", { valueAsNumber: true })} />
        <Input {...form.register("currency")} />
        <Input {...form.register("category")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="receipt">Receipt</Label>
        <div className="flex gap-2">
          <Input id="receipt" type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && scanReceipt(event.target.files[0])} />
          <Button type="button" variant="outline" size="icon" aria-label="Scan receipt">
            <ReceiptText className="size-4" />
          </Button>
        </div>
      </div>
      <div className="grid gap-2">
        {participants.fields.map((field, index) => (
          <div key={field.id} className="flex gap-2">
            <Input {...form.register(`participants.${index}.memberId`)} />
            <Input type="number" step="0.01" placeholder="Custom amount" {...form.register(`participants.${index}.amount`, { valueAsNumber: true })} />
            <Button type="button" variant="ghost" size="icon" aria-label="Remove participant" onClick={() => participants.remove(index)}>
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => participants.append({ memberId: "" })}>
          <Plus className="size-4" /> Participant
        </Button>
      </div>
      <Button disabled={form.formState.isSubmitting}>Add expense</Button>
    </form>
  );
}
