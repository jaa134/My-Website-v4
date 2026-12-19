import { profile } from "./app/data/profile";

export default defineNuxtConfig({
  compatibilityDate: "2025-12-01",
  devtools: { enabled: false },
  telemetry: false,
  css: [
    "~/assets/styles/flight.css",
    "~/assets/styles/base.css",
    "~/assets/styles/navigation.css",
    "~/assets/styles/contact.css",
    "~/assets/styles/mission.css",
  ],
  components: [{ path: "~/components", pathPrefix: false }],
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      title: `Jacob Alspaw — ${profile.headline} & satellite operator`,
      meta: [
        {
          name: "description",
          content: profile.description,
        },
        { name: "theme-color", content: "#0a3033" },
        { property: "og:title", content: "Jacob Alspaw — From the ground up" },
        {
          property: "og:description",
          content: "I build the tools that fly satellites. Sometimes I fly them, too.",
        },
        { property: "og:type", content: "website" },
      ],
      link: [
        { rel: "icon", href: "/art/mark.svg", type: "image/svg+xml" },
        {
          rel: "preload",
          href: "/fonts/barlow.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "anonymous",
        },
        { rel: "preload", href: "/art/day.webp", as: "image" },
      ],
    },
  },
});
