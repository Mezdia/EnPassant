import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { clickMainlineMove, doubleClickFile, normalizeSan } from "./autoplay";

beforeEach(() => {
    document.body.innerHTML = "";
    // jsdom 28 rejects its own window in MouseEvent's `view` option.
    class TestMouseEvent extends window.MouseEvent {
        constructor(type: string, init: MouseEventInit = {}) {
            const options = { ...init };
            delete options.view;
            super(type, options);
        }
    }
    vi.stubGlobal("PointerEvent", TestMouseEvent);
    vi.stubGlobal("MouseEvent", TestMouseEvent);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

test("matches figurine notation to the fixture SAN", () => {
    expect(normalizeSan("♗c4")).toBe("Bc4");
    expect(normalizeSan("♞f6")).toBe("Nf6");

    const button = document.createElement("button");
    button.textContent = "♗c4";
    const onClick = vi.fn();
    button.addEventListener("click", onClick);
    document.body.append(button);

    expect(clickMainlineMove({ file: "Immortal-Game.pgn", moves: ["Bc4"] }, 0)).toBe(true);
    expect(onClick).toHaveBeenCalledOnce();
});

test("opens a plain file row with a double-click", () => {
    const row = document.createElement("div");
    const label = document.createElement("span");
    label.textContent = "Morphy-Opera-Game";
    row.append(label);
    document.body.append(row);

    const onClick = vi.fn();
    const onDoubleClick = vi.fn();
    row.addEventListener("click", onClick);
    row.addEventListener("dblclick", onDoubleClick);

    expect(doubleClickFile("Morphy-Opera-Game")).toBe(true);
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(onDoubleClick).toHaveBeenCalledOnce();
});
