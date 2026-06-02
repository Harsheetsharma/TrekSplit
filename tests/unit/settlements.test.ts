import { describe, expect, it } from "vitest";
import { calculateMemberBalances, simplifyDebts } from "@/lib/settlements";

describe("settlement simplification", () => {
  it("minimizes chained debt into direct transfers", () => {
    const balances = [
      { memberId: "a", net: -800 },
      { memberId: "b", net: 800 },
      { memberId: "c", net: 0 },
    ];

    expect(simplifyDebts(balances)).toEqual([{ fromMemberId: "a", toMemberId: "b", amount: 800 }]);
  });

  it("calculates paid, owed, and net balances", () => {
    const balances = calculateMemberBalances(
      [{ id: "expense-1", paidByMemberId: "a", convertedAmount: 900 }],
      [
        { expenseId: "expense-1", memberId: "a", shareAmount: 300 },
        { expenseId: "expense-1", memberId: "b", shareAmount: 300 },
        { expenseId: "expense-1", memberId: "c", shareAmount: 300 },
      ],
    );

    expect(balances.find((balance) => balance.memberId === "a")?.net).toBe(600);
    expect(simplifyDebts(balances)).toHaveLength(2);
  });
});
