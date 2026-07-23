/** Single source of truth for external site links and contact details. */

/** Canonical production origin — drives sitemap, robots and absolute OG URLs. */
export const SITE_URL = "https://camosdigital.com";

export const CALENDLY_URL = "https://calendly.com/flowctal/30min";

export const CONTACT_EMAIL = "gerencia@camosdigital.com";

export const FACEBOOK_URL =
  "https://www.facebook.com/people/Camos-Digital/61591921154860/";
export const INSTAGRAM_URL = "https://www.instagram.com/camosdigital/";

export type SocialLink = {
  /** lowercase label used in the footer index */
  label: string;
  href: string;
  /** which inline brand mark to render — see components/ui/SocialIcons.tsx */
  icon: "facebook" | "instagram";
};

/** Only accounts that actually exist ship here. */
export const SOCIAL_LINKS: readonly SocialLink[] = [
  { label: "facebook", href: FACEBOOK_URL, icon: "facebook" },
  { label: "instagram", href: INSTAGRAM_URL, icon: "instagram" },
];

/**
 * Public "write a review" link for the Google Business profile. Fill this in
 * once the profile exists (Google Business → Ask for reviews → copy link, or
 * https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID). Empty
 * until then; the testimonials section hides its review CTA when unset.
 */
export const GOOGLE_REVIEW_URL = "";
