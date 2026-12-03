import { expect, test } from "vitest";
import { installMockTauri, joinPaths } from "./mock";

test("an absolute path replaces the supplied base directory", () => {
    expect(joinPaths(["/demo/appdata", "/demo/documents/analysis"])).toBe(
        "/demo/documents/analysis",
    );
    expect(joinPaths(["/demo/documents", "analysis", "game.pgn"])).toBe(
        "/demo/documents/analysis/game.pgn",
    );
});

test("unavailable commands reject with a raw error", async () => {
    installMockTauri();
    const internals = (
        window as unknown as {
            __TAURI_INTERNALS__: {
                invoke: (command: string, args?: Record<string, unknown>) => Promise<unknown>;
            };
        }
    ).__TAURI_INTERNALS__;

    await expect(internals.invoke("plugin:app|tauri_version")).resolves.toBe("2.10.0");
    await expect(internals.invoke("get_sound_server_port")).rejects.toBe(
        "The native sound server is unavailable in the browser demo",
    );
    await expect(internals.invoke("not_a_demo_command")).rejects.toBe(
        "Command not available in the demo: not_a_demo_command",
    );
});

test("PGN commands use the generated file argument", async () => {
    installMockTauri();
    const internals = (
        window as unknown as {
            __TAURI_INTERNALS__: {
                invoke: (command: string, args?: Record<string, unknown>) => Promise<unknown>;
            };
        }
    ).__TAURI_INTERNALS__;
    const file = "/demo/documents/Morphy-Opera-Game.pgn";

    await expect(internals.invoke("count_pgn_games", { file })).resolves.toBe(1);
    const games = (await internals.invoke("read_games", { file, start: 0, end: 0 })) as string[];
    expect(games[0]).toContain('[Event "Opera Game"]');
});
