export default function manifest() {
  return {
    name: "Linkcart Orders",
    short_name: "Linkcart",
    description: "Every link purchase, in one place.",
    start_url: "/",
    id: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#f4f4ef",
    theme_color: "#236f68",
    categories: ["business", "shopping"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
    ],
  };
}
