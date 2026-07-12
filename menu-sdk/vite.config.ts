/**
 * @author Darleine Abellard
 * Eulerity FDE Assignment
 *
 * Vite config for building menu-sdk as a distributable library, rather
 * than a full app. "Library mode" bundles src/index.ts into a single
 * output file, instead of generating an app with its own index.html.
 */
import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
    build: {
        lib: {
            entry: resolve(__dirname, "src/index.ts"),
            name: "MenuWidget",
            fileName: "menu-widget",
            formats: ["es"],
        },
    },
});