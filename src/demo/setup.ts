import { installMockTauri } from "./tauri/mock";
import { bootstrapDemo } from "./bootstrap";
import { initDemoI18n } from "./i18n";
import { installDemoStorage } from "./storage";

/**
 * Side-effect setup module. It must be imported BEFORE the App module graph:
 * several app modules call Tauri APIs at module scope (TopBar's
 * getCurrentWebviewWindow, keybinds' platform()), so the runtime shim and the
 * seeded environment have to be live the moment those modules evaluate.
 */

// Namespace storage before any app module can read or clear it. The embed is
// same-origin, so unscoped writes would otherwise affect the host website.
installDemoStorage();

// Normalise the page URL so the router always mounts at "/". The demo can be
// served as .../index.html (website /demo/, CDN mirrors); pointing the path
// at the parent directory keeps TanStack Router's basepath derivation simple
// without triggering a navigation.
if (window.location.pathname.endsWith("/index.html")) {
    const base = window.location.pathname.slice(0, -"index.html".length);
    window.history.replaceState(
        null,
        "",
        `${base}${window.location.search}${window.location.hash}`,
    );
}

// Fresh demo tab state on every load: main.tsx opens a random fixture game.
// The storage shim limits this clear to demo-owned keys on the shared origin.
sessionStorage.clear();

bootstrapDemo();
installMockTauri();
initDemoI18n();
