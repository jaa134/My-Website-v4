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
  hooks: {
    "nitro:init"(nitro) {
      if (!nitro.options.static) return;
      // Use the rendered Nuxt error page instead of a blank 404 shell on static hosts.
      nitro.options.prerender.ignore.push("/404.html");
      nitro.options.prerender.routes.push("/404");
      nitro.hooks.hook("prerender:generate", (route) => {
        if (route.route === "/404" && route.error?.statusCode === 404 && route.contentType?.includes("text/html")) {
          route.fileName = "/404.html";
          delete route.error;
        }
      });
    },
  },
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
      ],
      link: [
        { rel: "manifest", href: "/site.webmanifest" },
        { rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
        ...[16, 32, 48, 96].map((size) => ({
          rel: "icon" as const,
          href: `/favicon-${size}x${size}.png`,
          sizes: `${size}x${size}`,
          type: "image/png",
        })),
        { rel: "icon", href: "/art/mark.svg", type: "image/svg+xml", sizes: "any" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
        {
          rel: "preload",
          href: "/fonts/barlow.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "anonymous",
        },
      ],
    },
  },
});
