export const DEFAULT_COLORS = [
  { bg: "#CFE8FA", ink: "#0F3A57" },
  { bg: "#CDEFE0", ink: "#0E4A33" },
  { bg: "#FFDCC7", ink: "#6B2E0E" },
  { bg: "#FFF0B8", ink: "#5C4500" },
  { bg: "#E3DBFA", ink: "#34236B" },
  { bg: "#FAD4DE", ink: "#6B1A33" },
  { bg: "#EFE3CF", ink: "#4A3A1E" },
  { bg: "#C8EDEE", ink: "#0B4648" },
  { bg: "#FFD0C8", ink: "#6E1F14" },
  { bg: "#D6E0FF", ink: "#1F2F6E" },
  { bg: "#DDE8CF", ink: "#34451C" },
  { bg: "#1E3A52", ink: "#E6F2FB" },
  { bg: "#2A2D34", ink: "#F2F2F2" },
  { bg: "#D4AF37", ink: "#2A2000" },
];
export const isDefault = (avatar) => avatar?.type === "default" || avatar?.type === "cat";
export const randomDefault = () => ({ type: "default", id: 1 + Math.floor(Math.random() * DEFAULT_COLORS.length) });
export const defaultColors = (avatar) =>
  DEFAULT_COLORS[(((Number(avatar?.id) || 1) - 1) % DEFAULT_COLORS.length + DEFAULT_COLORS.length) % DEFAULT_COLORS.length];

export function avatarSrc(avatar) {
  if (!avatar || isDefault(avatar)) return null;
  if (avatar.dataUrl) return avatar.dataUrl;
  if (avatar.file) return `/api/avatars/${avatar.file}`;
  return null;
}

export function checkImageFile(file) {
  if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) return "avatar_type";
  if (file.size > 15 * 1024 * 1024) return "avatar_size";
  return null;
}
