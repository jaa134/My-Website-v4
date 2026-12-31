import { lookoutImages } from "~/data/lookout";
import startup from "~/scene/journey/startup.js?raw";

export function usePortfolioHead() {
  // Choose the opening scene or restore a bookmark before the browser paints.
  if (import.meta.server) useServerHead({ script: [{ innerHTML: startup }] });

  const site = "https://jacob-alspaw.com/";
  const socialImage = site + "art/portfolio.jpg";
  const imageAlt =
    "Jacob Alspaw, frontend lead and satellite pilot. A satellite passes over a mountain lookout at sunrise.";

  useSeoMeta({
    ogTitle: "Jacob Alspaw — From the ground up",
    ogDescription: "I build the tools that fly satellites. Sometimes I fly them, too.",
    ogType: "website",
    ogUrl: site,
    ogImage: socialImage,
    ogImageType: "image/jpeg",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: imageAlt,

    twitterCard: "summary_large_image",
    twitterImage: socialImage,
    twitterImageAlt: imageAlt,
  });

  useHead({ link: lookoutImages.map((image) => ({ rel: "preload", as: "image", ...image })) });
}
