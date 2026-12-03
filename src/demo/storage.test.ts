import { afterEach, beforeEach, expect, test } from "vitest";
import { installDemoStorage } from "./storage";

let restoreStorage: (() => void) | undefined;

beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("host-local-sentinel", "keep-local");
    sessionStorage.setItem("host-session-sentinel", "keep-session");
    restoreStorage = installDemoStorage();
});

afterEach(() => {
    restoreStorage?.();
    restoreStorage = undefined;
    localStorage.clear();
    sessionStorage.clear();
});

test("demo storage reads and writes only its own namespace", () => {
    localStorage.setItem("theme", "dark");
    sessionStorage.setItem("demo-tab", "tree");

    expect(localStorage.getItem("theme")).toBe("dark");
    expect(sessionStorage.getItem("demo-tab")).toBe("tree");
    expect(localStorage.getItem("host-local-sentinel")).toBeNull();
    expect(sessionStorage.getItem("host-session-sentinel")).toBeNull();

    expect(localStorage.length).toBe(1);
    expect(sessionStorage.length).toBe(1);
    expect(localStorage.key(0)).toBe("theme");
    expect(sessionStorage.key(0)).toBe("demo-tab");
});

test("clear and reset preserve host storage sentinels", () => {
    localStorage.setItem("theme", "dark");
    sessionStorage.setItem("demo-tab", "tree");

    localStorage.clear();
    sessionStorage.clear();

    restoreStorage?.();
    restoreStorage = undefined;
    expect(localStorage.getItem("host-local-sentinel")).toBe("keep-local");
    expect(sessionStorage.getItem("host-session-sentinel")).toBe("keep-session");
    expect(localStorage.getItem("enpassant-demo:v1:theme")).toBeNull();
    expect(sessionStorage.getItem("enpassant-demo:v1:demo-tab")).toBeNull();
});
