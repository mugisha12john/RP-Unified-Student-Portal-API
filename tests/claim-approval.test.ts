const mockClientQuery = jest.fn();
jest.mock("../src/config/db", () => ({
  query: jest.fn(),
  transaction: (
    work: (client: { query: typeof mockClientQuery }) => Promise<unknown>,
  ) => work({ query: mockClientQuery }),
}));

import { changeClaimStatus } from "../src/repositories/items.repository";

describe("claim approval transaction", () => {
  beforeEach(() => {
    mockClientQuery.mockReset();
    mockClientQuery
      .mockResolvedValueOnce({
        rows: [
          {
            id: 8,
            item_id: 3,
            claimant_id: 4,
            status: "pending",
            item_status: "open",
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [{ id: 8, item_id: 3, claimant_id: 4, status: "approved" }],
      })
      .mockResolvedValueOnce({ rowCount: 1, rows: [] })
      .mockResolvedValueOnce({ rowCount: 2, rows: [] });
  });

  it("marks the item returned and rejects competing pending claims", async () => {
    const result = await changeClaimStatus(8, 9, "approved");
    expect(result.status).toBe("approved");
    expect(mockClientQuery.mock.calls[2][0]).toContain(
      "UPDATE items SET status='returned'",
    );
    expect(mockClientQuery.mock.calls[3][0]).toContain("status='rejected'");
  });
});
