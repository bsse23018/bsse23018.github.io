import { defineConfig } from "vite";

// Puts the small stylesheet inside the page and names the hall's file there,
// so a first visit needs fewer trips to the server.
const fewerTrips = {
  name: "fewer-trips",
  enforce: "post",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle }) {
      if (!bundle) return html;
      const files = Object.values(bundle);
      const hall = files.find((f) => f.type === "chunk" && f.name === "hall");
      html = html.replaceAll("%HALL%", "/" + hall.fileName);
      return html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/g, (tag, name) => {
        const css = bundle[name];
        if (!css) return tag;
        delete bundle[name];
        return `<style>${css.source}</style>`;
      });
    },
  },
};

export default defineConfig({
  plugins: [fewerTrips],
  build: { target: "es2022", chunkSizeWarningLimit: 900 },
});
