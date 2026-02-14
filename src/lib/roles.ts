export const roles = [
  "guardian",
  "girl",
  "boy",
  "young_woman",
  "mentor",
  "admin",
] as const;

export type Role = (typeof roles)[number];

export const minorRoles: Role[] = ["girl", "boy"];
