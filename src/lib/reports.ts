import Papa from "papaparse";
import { jsPDF } from "jspdf";
import type { Expense, MemberBalance, SettlementSuggestion, TripMember } from "@/types/domain";
import { formatMoney } from "@/lib/utils";

export function expensesToCsv(expenses: Expense[], members: TripMember[]) {
  const memberById = new Map(members.map((member) => [member.id, member.displayName]));
  return Papa.unparse(
    expenses.map((expense) => ({
      title: expense.title,
      category: expense.category,
      amount: expense.amount,
      currency: expense.currency,
      paidBy: memberById.get(expense.paidByMemberId) ?? "Unknown",
      date: expense.expenseDate,
      tags: expense.tags.join(", "),
    })),
  );
}

export function buildExpensePdfReport(input: {
  tripName: string;
  expenses: Expense[];
  members: TripMember[];
  balances: MemberBalance[];
  settlements: SettlementSuggestion[];
}) {
  const doc = new jsPDF();
  const members = new Map(input.members.map((member) => [member.id, member.displayName]));
  let y = 18;

  doc.setFontSize(18);
  doc.text(`${input.tripName} expense report`, 14, y);
  y += 12;

  doc.setFontSize(11);
  doc.text("Member summary", 14, y);
  y += 8;
  input.balances.forEach((balance) => {
    doc.text(
      `${members.get(balance.memberId) ?? "Unknown"} paid ${formatMoney(balance.paid)} owes ${formatMoney(balance.owes)} net ${formatMoney(balance.net)}`,
      14,
      y,
    );
    y += 7;
  });

  y += 5;
  doc.text("Settlement suggestions", 14, y);
  y += 8;
  input.settlements.forEach((settlement) => {
    doc.text(
      `${members.get(settlement.fromMemberId) ?? "Unknown"} pays ${members.get(settlement.toMemberId) ?? "Unknown"} ${formatMoney(settlement.amount)}`,
      14,
      y,
    );
    y += 7;
  });

  return doc;
}
