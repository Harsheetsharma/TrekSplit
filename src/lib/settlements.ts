import type { Expense, ExpenseParticipant, MemberBalance, SettlementSuggestion } from "@/types/domain";

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateMemberBalances(
  expenses: Pick<Expense, "id" | "paidByMemberId" | "convertedAmount">[],
  participants: Pick<ExpenseParticipant, "expenseId" | "memberId" | "shareAmount">[],
): MemberBalance[] {
  const balances = new Map<string, MemberBalance>();

  const get = (memberId: string) => {
    if (!balances.has(memberId)) balances.set(memberId, { memberId, paid: 0, owes: 0, net: 0 });
    return balances.get(memberId)!;
  };

  for (const expense of expenses) {
    const balance = get(expense.paidByMemberId);
    balance.paid = roundMoney(balance.paid + expense.convertedAmount);
  }

  for (const participant of participants) {
    const balance = get(participant.memberId);
    balance.owes = roundMoney(balance.owes + participant.shareAmount);
  }

  for (const balance of balances.values()) {
    balance.net = roundMoney(balance.paid - balance.owes);
  }

  return [...balances.values()].sort((a, b) => b.net - a.net);
}

export function simplifyDebts(balances: Pick<MemberBalance, "memberId" | "net">[]): SettlementSuggestion[] {
  const creditors = balances
    .filter((balance) => balance.net > 0.009)
    .map((balance) => ({ memberId: balance.memberId, amount: roundMoney(balance.net) }))
    .sort((a, b) => b.amount - a.amount);
  const debtors = balances
    .filter((balance) => balance.net < -0.009)
    .map((balance) => ({ memberId: balance.memberId, amount: roundMoney(Math.abs(balance.net)) }))
    .sort((a, b) => b.amount - a.amount);

  const suggestions: SettlementSuggestion[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amount = roundMoney(Math.min(debtor.amount, creditor.amount));

    if (amount > 0) {
      suggestions.push({
        fromMemberId: debtor.memberId,
        toMemberId: creditor.memberId,
        amount,
      });
    }

    debtor.amount = roundMoney(debtor.amount - amount);
    creditor.amount = roundMoney(creditor.amount - amount);

    if (debtor.amount <= 0.009) debtorIndex += 1;
    if (creditor.amount <= 0.009) creditorIndex += 1;
  }

  return suggestions;
}
