import type { ExpenseInput } from "@/lib/validation";

export interface CalculatedParticipantShare {
  memberId: string;
  shareAmount: number;
  percentage: number | null;
  shares: number | null;
}

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function distributeRemainder(shares: CalculatedParticipantShare[], target: number) {
  const current = roundMoney(shares.reduce((sum, item) => sum + item.shareAmount, 0));
  let cents = Math.round((target - current) * 100);
  let index = 0;

  while (cents !== 0 && shares.length > 0) {
    const delta = cents > 0 ? 0.01 : -0.01;
    shares[index].shareAmount = roundMoney(shares[index].shareAmount + delta);
    cents += cents > 0 ? -1 : 1;
    index = (index + 1) % shares.length;
  }
}

export function calculateParticipantShares(expense: ExpenseInput): CalculatedParticipantShare[] {
  const amount = roundMoney(expense.amount);
  const participants = expense.participants;

  let shares: CalculatedParticipantShare[];

  if (expense.splitMode === "equal") {
    const equal = roundMoney(amount / participants.length);
    shares = participants.map((participant) => ({
      memberId: participant.memberId,
      shareAmount: equal,
      percentage: null,
      shares: null,
    }));
  } else if (expense.splitMode === "percentage") {
    const totalPercentage = roundMoney(participants.reduce((sum, item) => sum + (item.percentage ?? 0), 0));
    if (totalPercentage !== 100) throw new Error("Percentage split must total 100.");
    shares = participants.map((participant) => ({
      memberId: participant.memberId,
      shareAmount: roundMoney((amount * (participant.percentage ?? 0)) / 100),
      percentage: participant.percentage ?? 0,
      shares: null,
    }));
  } else if (expense.splitMode === "custom") {
    const total = roundMoney(participants.reduce((sum, item) => sum + (item.amount ?? 0), 0));
    if (total !== amount) throw new Error("Custom split amounts must match the expense amount.");
    shares = participants.map((participant) => ({
      memberId: participant.memberId,
      shareAmount: roundMoney(participant.amount ?? 0),
      percentage: null,
      shares: null,
    }));
  } else {
    const totalShares = participants.reduce((sum, item) => sum + (item.shares ?? 0), 0);
    if (totalShares <= 0) throw new Error("Shares split requires positive weights.");
    shares = participants.map((participant) => ({
      memberId: participant.memberId,
      shareAmount: roundMoney((amount * (participant.shares ?? 0)) / totalShares),
      percentage: null,
      shares: participant.shares ?? 0,
    }));
  }

  distributeRemainder(shares, amount);
  return shares;
}
