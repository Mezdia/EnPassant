import { Chess } from "chessops";
import { makeFen } from "chessops/fen";
import { parseSan } from "chessops/san";

export type DemoOpening = {
    name: string;
    fen: string;
    pgn: string;
};

function opening(name: string, pgn = ""): DemoOpening {
    const position = Chess.default();
    for (const san of pgn.split(/\s+/).filter((token) => token && !/^\d+\.$/.test(token))) {
        const move = parseSan(position, san);
        if (!move) {
            throw new Error(`Invalid demo opening move "${san}" in ${name}`);
        }
        position.play(move);
    }
    return { name, pgn, fen: makeFen(position.toSetup()) };
}

// A compact, deterministic subset of the native opening table. Keeping the
// positions derived from PGN prevents stale FEN fixtures when chessops changes.
export const DEMO_OPENINGS: DemoOpening[] = [
    opening("Starting Position"),
    opening("King's Pawn Game", "1. e4"),
    opening("Sicilian Defense", "1. e4 c5"),
    opening("French Defense", "1. e4 e6"),
    opening("Caro-Kann Defense", "1. e4 c6"),
    opening("King's Gambit", "1. e4 e5 2. f4"),
    opening("King's Gambit Accepted", "1. e4 e5 2. f4 exf4"),
    opening("King's Gambit Accepted: Bishop's Gambit", "1. e4 e5 2. f4 exf4 3. Bc4"),
    opening(
        "King's Gambit Accepted: Bishop's Gambit, Bryan Countergambit",
        "1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5",
    ),
    opening("Philidor Defense", "1. e4 e5 2. Nf3 d6"),
    opening("Ruy Lopez", "1. e4 e5 2. Nf3 Nc6 3. Bb5"),
    opening("Italian Game", "1. e4 e5 2. Nf3 Nc6 3. Bc4"),
    opening("Queen's Gambit", "1. d4 d5 2. c4"),
    opening(
        "Grünfeld Defense: Russian Variation",
        "1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6",
    ),
];

export function findOpeningByFen(fen: string): DemoOpening | undefined {
    return DEMO_OPENINGS.find((opening) => opening.fen === fen);
}

export function findOpeningByName(name: string): DemoOpening | undefined {
    return DEMO_OPENINGS.find((opening) => opening.name === name);
}

export function searchOpenings(query: string): { name: string; fen: string }[] {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return [];
    return DEMO_OPENINGS.filter((opening) => opening.name.toLocaleLowerCase().includes(normalized))
        .slice(0, 15)
        .map(({ name, fen }) => ({ name, fen }));
}
