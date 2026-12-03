import { expect, test } from "vitest";
import { DEMO_OPENINGS, findOpeningByFen, findOpeningByName, searchOpenings } from "./openings";

test("derives searchable opening positions from legal PGN", () => {
    const accepted = findOpeningByName("King's Gambit Accepted");
    expect(accepted).toBeDefined();
    expect(findOpeningByFen(accepted!.fen)?.name).toBe("King's Gambit Accepted");
    expect(findOpeningByFen(DEMO_OPENINGS[0].fen)?.name).toBe("Starting Position");
});

test("returns opening names and PGN in the native command shapes", () => {
    expect(searchOpenings("sicilian")).toEqual([
        { name: "Sicilian Defense", fen: findOpeningByName("Sicilian Defense")!.fen },
    ]);
    expect(findOpeningByName("Italian Game")?.pgn).toBe("1. e4 e5 2. Nf3 Nc6 3. Bc4");
    expect(searchOpenings("not an opening")).toEqual([]);
});
