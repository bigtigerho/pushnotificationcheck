export default function manifest() {
  return {
    name: "Linkcart Orders",
    short_name: "Linkcart",
    description: "Every link purchase, in one place.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#f4f4ef",
    theme_color: "#236f68",
    categories: ["business", "shopping"],
    icons: [
      { src: "/icon-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any maskable" },
      { src: "/icon-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any maskable" },
    ],
  };
}
