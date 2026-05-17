import { formatTokenAmount } from "./utils";

describe("formatTokenAmount", () => {
  it("formats whole token amounts without a fractional part", () => {
    expect(formatTokenAmount(10_000_000n, 7)).toBe("1");
  });

  it("pads and truncates fractional token units to four display decimals", () => {
    expect(formatTokenAmount(12_345_678n, 7)).toBe("1.2345");
  });

  it("supports tokens that use no decimal places", () => {
    expect(formatTokenAmount(42n, 0)).toBe("42");
  });
});
