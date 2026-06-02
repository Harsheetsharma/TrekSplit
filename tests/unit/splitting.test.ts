import { describe, expect, it } from "vitest";
import { calculateParticipantShares } from "@/lib/splitting";

const baseExpense = {
  title: "Cab",
  amount: 100,
  currency: "INR" as const,
  category: "travel" as const,
  expenseDate: "2026-06-02",
  paidByMemberId: "11111111-1111-1111-1111-111111111111",
  tags: [],
};

describe("expense splitting", () => {
  it("splits equally and preserves total", () => {
    const shares = calculateParticipantShares({
      ...baseExpense,
      splitMode: "equal",
      participants: [
        { memberId: "11111111-1111-1111-1111-111111111111" },
        { memberId: "22222222-2222-2222-2222-222222222222" },
        { memberId: "33333333-3333-3333-3333-333333333333" },
      ],
    });
    expect(shares.reduce((sum, share) => sum + share.shareAmount, 0)).toBe(100);
  });

  it("validates percentage totals", () => {
    expect(() =>
      calculateParticipantShares({
        ...baseExpense,
        splitMode: "percentage",
        participants: [
          { memberId: "11111111-1111-1111-1111-111111111111", percentage: 60 },
          { memberId: "22222222-2222-2222-2222-222222222222", percentage: 20 },
        ],
      }),
    ).toThrow("Percentage split must total 100.");
  });
});
