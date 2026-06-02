"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CircleDollarSign,
  MapPin,
  Plus,
  ReceiptText,
  RotateCcw,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { demoTrips, type DemoExpense, type DemoMember, type DemoTrip } from "@/lib/demo-data";
import { formatMoney } from "@/lib/utils";
import type { CurrencyCode, ExpenseCategory } from "@/types/domain";

const storageKey = "treksplit.demo.v1";
const categories: ExpenseCategory[] = ["food", "travel", "stay", "equipment", "emergency", "miscellaneous"];

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatDateRange(trip: Pick<DemoTrip, "startDate" | "endDate">) {
  const options = { month: "short", day: "numeric" } as const;
  const start = new Intl.DateTimeFormat("en", options).format(new Date(`${trip.startDate}T00:00:00`));
  const end = new Intl.DateTimeFormat("en", options).format(new Date(`${trip.endDate}T00:00:00`));
  return `${start} - ${end}`;
}

function splitEqually(amount: number, memberIds: string[]) {
  const base = Math.floor((amount * 100) / memberIds.length);
  let remainder = Math.round(amount * 100) - base * memberIds.length;
  return memberIds.map((memberId) => {
    const cents = base + (remainder > 0 ? 1 : 0);
    remainder -= remainder > 0 ? 1 : 0;
    return { memberId, shareAmount: roundMoney(cents / 100) };
  });
}

function getMemberName(trip: DemoTrip, memberId: string) {
  return trip.members.find((member) => member.id === memberId)?.displayName ?? "Unknown";
}

function getBalances(trip: DemoTrip) {
  const balances = new Map<string, { memberId: string; paid: number; owes: number; net: number }>();
  const get = (memberId: string) => {
    if (!balances.has(memberId)) balances.set(memberId, { memberId, paid: 0, owes: 0, net: 0 });
    return balances.get(memberId)!;
  };

  trip.members.forEach((member) => get(member.id));
  trip.expenses.forEach((expense) => {
    get(expense.paidByMemberId).paid = roundMoney(get(expense.paidByMemberId).paid + expense.amount);
    expense.participants.forEach((participant) => {
      get(participant.memberId).owes = roundMoney(get(participant.memberId).owes + participant.shareAmount);
    });
  });

  return [...balances.values()]
    .map((balance) => ({ ...balance, net: roundMoney(balance.paid - balance.owes) }))
    .sort((a, b) => b.net - a.net);
}

function getSettlements(trip: DemoTrip) {
  const creditors = getBalances(trip)
    .filter((balance) => balance.net > 0.009)
    .map((balance) => ({ memberId: balance.memberId, amount: balance.net }));
  const debtors = getBalances(trip)
    .filter((balance) => balance.net < -0.009)
    .map((balance) => ({ memberId: balance.memberId, amount: Math.abs(balance.net) }));
  const settlements: Array<{ fromMemberId: string; toMemberId: string; amount: number }> = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtors[debtorIndex] && creditors[creditorIndex]) {
    const amount = roundMoney(Math.min(debtors[debtorIndex].amount, creditors[creditorIndex].amount));
    settlements.push({
      fromMemberId: debtors[debtorIndex].memberId,
      toMemberId: creditors[creditorIndex].memberId,
      amount,
    });
    debtors[debtorIndex].amount = roundMoney(debtors[debtorIndex].amount - amount);
    creditors[creditorIndex].amount = roundMoney(creditors[creditorIndex].amount - amount);
    if (debtors[debtorIndex].amount <= 0.009) debtorIndex += 1;
    if (creditors[creditorIndex].amount <= 0.009) creditorIndex += 1;
  }

  return settlements;
}

function useDemoTrips() {
  const [trips, setTrips] = useState<DemoTrip[]>(demoTrips);

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) setTrips(JSON.parse(saved) as DemoTrip[]);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(trips));
  }, [trips]);

  return { trips, setTrips };
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof ReceiptText;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardDescription>{label}</CardDescription>
        <Icon className="size-5 text-primary" />
      </CardHeader>
      <CardContent>
        <CardTitle>{value}</CardTitle>
      </CardContent>
    </Card>
  );
}

function TripForm({ onCreate }: { onCreate: (trip: DemoTrip) => void }) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [memberNames, setMemberNames] = useState("Me, Friend");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create trip</CardTitle>
        <CardDescription>Add friends now, then split expenses from the trip page.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const members = memberNames
              .split(",")
              .map((member) => member.trim())
              .filter(Boolean)
              .map<DemoMember>((displayName, index) => ({
                id: `${Date.now()}-${index}`,
                displayName,
                email: "",
                role: index === 0 ? "owner" : "member",
              }));
            if (!name.trim() || members.length < 2) return;
            onCreate({
              id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
              name: name.trim(),
              location: location.trim() || "Unplanned",
              startDate: new Date().toISOString().slice(0, 10),
              endDate: new Date().toISOString().slice(0, 10),
              defaultCurrency: "INR",
              members,
              expenses: [],
            });
            setName("");
            setLocation("");
            setMemberNames("Me, Friend");
          }}
        >
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Trip name" />
          <Input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Location" />
          <Input
            value={memberNames}
            onChange={(event) => setMemberNames(event.target.value)}
            placeholder="Friends, separated by commas"
          />
          <Button>
            <Plus className="size-4" /> Create trip
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function ExpenseForm({ trip, onAdd }: { trip: DemoTrip; onAdd: (expense: DemoExpense) => void }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("food");
  const [paidBy, setPaidBy] = useState(trip.members[0]?.id ?? "");
  const [selected, setSelected] = useState<string[]>(trip.members.map((member) => member.id));

  useEffect(() => {
    setPaidBy(trip.members[0]?.id ?? "");
    setSelected(trip.members.map((member) => member.id));
  }, [trip.id, trip.members]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add expense</CardTitle>
        <CardDescription>Split equally across selected friends.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const numericAmount = Number(amount);
            if (!title.trim() || numericAmount <= 0 || selected.length === 0) return;
            onAdd({
              id: `expense-${Date.now()}`,
              title: title.trim(),
              amount: roundMoney(numericAmount),
              currency: trip.defaultCurrency,
              category,
              expenseDate: new Date().toISOString().slice(0, 10),
              paidByMemberId: paidBy,
              splitMode: "equal",
              participants: splitEqually(numericAmount, selected),
            });
            setTitle("");
            setAmount("");
          }}
        >
          <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
            <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What was paid for?" />
            <Input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              inputMode="decimal"
              type="number"
              min="0"
              step="0.01"
              placeholder="Amount"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-2 text-sm">
              <span className="font-medium">Paid by</span>
              <select
                value={paidBy}
                onChange={(event) => setPaidBy(event.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm shadow-sm"
              >
                {trip.members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.displayName}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm">
              <span className="font-medium">Category</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value as ExpenseCategory)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm shadow-sm"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-2">
            <Label>Split with</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {trip.members.map((member) => {
                const isSelected = selected.includes(member.id);
                return (
                  <button
                    type="button"
                    key={member.id}
                    onClick={() =>
                      setSelected((current) =>
                        current.includes(member.id)
                          ? current.filter((memberId) => memberId !== member.id)
                          : [...current, member.id],
                      )
                    }
                    className="flex h-10 items-center justify-between rounded-md border px-3 text-sm transition hover:bg-muted"
                  >
                    {member.displayName}
                    {isSelected ? <Check className="size-4 text-primary" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
          <Button>
            <ReceiptText className="size-4" /> Add expense
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function DashboardDemo() {
  const { trips, setTrips } = useDemoTrips();
  const activeTrip = trips[0];
  const totalExpenses = trips.reduce((sum, trip) => sum + trip.expenses.reduce((total, expense) => total + expense.amount, 0), 0);
  const totalMembers = new Set(trips.flatMap((trip) => trip.members.map((member) => member.displayName))).size;
  const settlements = activeTrip ? getSettlements(activeTrip) : [];
  const recentExpenses = trips.flatMap((trip) => trip.expenses.map((expense) => ({ ...expense, tripName: trip.name }))).slice(0, 5);

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Local demo workspace</p>
          <h1 className="text-3xl font-semibold tracking-normal">Friends expense dashboard</h1>
        </div>
        <Button asChild>
          <Link href="/trips">
            Open trips <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total expenses" value={formatMoney(totalExpenses)} icon={ReceiptText} />
        <StatCard label="Trips" value={String(trips.length)} icon={MapPin} />
        <StatCard label="Friends" value={String(totalMembers)} icon={Users} />
        <StatCard label="Open settlements" value={String(settlements.length)} icon={CircleDollarSign} />
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader>
            <CardTitle>Recent expenses</CardTitle>
            <CardDescription>Newest shared costs across all friend groups.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {recentExpenses.map((expense) => (
              <div key={expense.id} className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <p className="font-medium">{expense.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {expense.tripName} · {expense.category}
                  </p>
                </div>
                <p className="font-semibold">{formatMoney(expense.amount, expense.currency)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <TripForm onCreate={(trip) => setTrips((current) => [trip, ...current])} />
      </section>
    </AppShell>
  );
}

export function TripsDemo() {
  const { trips, setTrips } = useDemoTrips();

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Plan, split, settle</p>
          <h1 className="text-3xl font-semibold tracking-normal">Trips</h1>
        </div>
        <Button variant="outline" onClick={() => setTrips(demoTrips)}>
          <RotateCcw className="size-4" /> Reset demo
        </Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-4 md:grid-cols-2">
          {trips.map((trip) => {
            const total = trip.expenses.reduce((sum, expense) => sum + expense.amount, 0);
            return (
              <Link href={`/trips/${trip.id}`} key={trip.id}>
                <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md">
                  <CardHeader>
                    <CardTitle>{trip.name}</CardTitle>
                    <CardDescription>{trip.members.length} friends</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <MapPin className="size-4" /> {trip.location}
                    </p>
                    <p className="flex items-center gap-2">
                      <CalendarDays className="size-4" /> {formatDateRange(trip)}
                    </p>
                    <p className="text-lg font-semibold text-foreground">{formatMoney(total, trip.defaultCurrency)}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
        <TripForm onCreate={(trip) => setTrips((current) => [trip, ...current])} />
      </div>
    </AppShell>
  );
}

export function TripDetailDemo({ tripId }: { tripId: string }) {
  const { trips, setTrips } = useDemoTrips();
  const trip = trips.find((item) => item.id === tripId) ?? trips[0];
  const balances = useMemo(() => (trip ? getBalances(trip) : []), [trip]);
  const settlements = useMemo(() => (trip ? getSettlements(trip) : []), [trip]);
  const total = trip?.expenses.reduce((sum, expense) => sum + expense.amount, 0) ?? 0;

  if (!trip) {
    return (
      <AppShell>
        <Card>
          <CardHeader>
            <CardTitle>No trip found</CardTitle>
            <CardDescription>Create a trip to start splitting with friends.</CardDescription>
          </CardHeader>
        </Card>
      </AppShell>
    );
  }

  function updateTrip(updater: (trip: DemoTrip) => DemoTrip) {
    setTrips((current) => current.map((item) => (item.id === trip.id ? updater(item) : item)));
  }

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{trip.location}</p>
          <h1 className="text-3xl font-semibold tracking-normal">{trip.name}</h1>
        </div>
        <Button asChild variant="outline">
          <Link href="/trips">Back to trips</Link>
        </Button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Trip total" value={formatMoney(total, trip.defaultCurrency)} icon={ReceiptText} />
        <StatCard label="Friends" value={String(trip.members.length)} icon={Users} />
        <StatCard label="Receivable" value={formatMoney(balances.filter((item) => item.net > 0).reduce((sum, item) => sum + item.net, 0), trip.defaultCurrency)} icon={ArrowDownLeft} />
        <StatCard label="Owed" value={formatMoney(Math.abs(balances.filter((item) => item.net < 0).reduce((sum, item) => sum + item.net, 0)), trip.defaultCurrency)} icon={ArrowUpRight} />
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-[1fr_380px]">
        <div className="grid gap-4">
          <ExpenseForm
            trip={trip}
            onAdd={(expense) => updateTrip((current) => ({ ...current, expenses: [expense, ...current.expenses] }))}
          />
          <Card>
            <CardHeader>
              <CardTitle>Expenses</CardTitle>
              <CardDescription>Every shared cost added for this trip.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {trip.expenses.map((expense) => (
                <div key={expense.id} className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{expense.title}</p>
                    <p className="text-sm text-muted-foreground">
                      Paid by {getMemberName(trip, expense.paidByMemberId)} · Split with {expense.participants.length}
                    </p>
                  </div>
                  <p className="font-semibold">{formatMoney(expense.amount, expense.currency)}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Balances</CardTitle>
              <CardDescription>Positive means that friend should receive money.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {balances.map((balance) => (
                <div key={balance.memberId} className="rounded-md border p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{getMemberName(trip, balance.memberId)}</p>
                    <p className={balance.net >= 0 ? "font-semibold text-emerald-600" : "font-semibold text-rose-600"}>
                      {formatMoney(balance.net, trip.defaultCurrency)}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Paid {formatMoney(balance.paid, trip.defaultCurrency)} · owes {formatMoney(balance.owes, trip.defaultCurrency)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle>Settle up</CardTitle>
              <CardDescription>Suggested payments to clear the group.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {settlements.length > 0 ? (
                settlements.map((settlement) => (
                  <div key={`${settlement.fromMemberId}-${settlement.toMemberId}`} className="rounded-md bg-primary/10 p-3">
                    <p className="font-medium">
                      {getMemberName(trip, settlement.fromMemberId)} pays {getMemberName(trip, settlement.toMemberId)}
                    </p>
                    <p className="text-2xl font-semibold">{formatMoney(settlement.amount, trip.defaultCurrency)}</p>
                  </div>
                ))
              ) : (
                <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">Everyone is settled.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
