import type { IconType } from "react-icons";
import { SiFacebook, SiInstagram, SiLinkedin, SiTiktok, SiWhatsapp, SiX, SiYoutube } from "react-icons/si";
import type { MarketingSocialNetwork } from "@shared/marketing-site-types";

export const SOCIAL_META: Record<MarketingSocialNetwork, { label: string; Icon: IconType }> = {
  instagram: { label: "Instagram", Icon: SiInstagram },
  facebook: { label: "Facebook", Icon: SiFacebook },
  linkedin: { label: "LinkedIn", Icon: SiLinkedin },
  whatsapp: { label: "WhatsApp", Icon: SiWhatsapp },
  youtube: { label: "YouTube", Icon: SiYoutube },
  x: { label: "X", Icon: SiX },
  tiktok: { label: "TikTok", Icon: SiTiktok },
};
