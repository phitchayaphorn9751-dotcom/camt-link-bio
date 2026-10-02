import {
  FaFacebook, FaInstagram, FaYoutube, FaTiktok, FaLine, FaXTwitter, FaLinkedin,
  FaGithub, FaDiscord, FaEnvelope, FaGlobe, FaPhone, FaSpotify,
} from "react-icons/fa6";
import type { IconType } from "react-icons";

export const PLATFORMS: Record<string, { label: string; Icon: IconType }> = {
  facebook: { label: "Facebook", Icon: FaFacebook },
  instagram: { label: "Instagram", Icon: FaInstagram },
  youtube: { label: "YouTube", Icon: FaYoutube },
  tiktok: { label: "TikTok", Icon: FaTiktok },
  line: { label: "LINE", Icon: FaLine },
  x: { label: "X (Twitter)", Icon: FaXTwitter },
  linkedin: { label: "LinkedIn", Icon: FaLinkedin },
  github: { label: "GitHub", Icon: FaGithub },
  discord: { label: "Discord", Icon: FaDiscord },
  spotify: { label: "Spotify", Icon: FaSpotify },
  email: { label: "อีเมล", Icon: FaEnvelope },
  phone: { label: "โทรศัพท์", Icon: FaPhone },
  website: { label: "เว็บไซต์", Icon: FaGlobe },
};

export const BRAND: Record<string, string> = {
  facebook: "#1877F2", instagram: "#E4405F", youtube: "#FF0000", tiktok: "#000000", line: "#06C755",
  x: "#000000", linkedin: "#0A66C2", github: "#181717", discord: "#5865F2", spotify: "#1DB954",
  email: "#EA4335", phone: "#34A853", website: "#D9480F",
};

export function SocialIcon({ platform, className }: { platform: string; className?: string }) {
  const Icon = (PLATFORMS[platform] ?? PLATFORMS.website).Icon;
  return <Icon className={className} aria-hidden />;
}
