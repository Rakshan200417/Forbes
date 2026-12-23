export function getDashboardPathForRole(role?: string | null): string {
  const normalized = (role || "").toLowerCase().trim();
  if (normalized === "super_admin" || normalized === "admin") {
    return "/admin";
  }
  if (
    normalized === "writer" ||
    normalized === "staff_writer" ||
    normalized === "contributor"
  ) {
    return "/writer";
  }
  return "/reader";
}

export function getDashboardLabelForRole(role?: string | null): string {
  const normalized = (role || "").toLowerCase().trim();
  if (normalized === "super_admin" || normalized === "admin") {
    return "Admin Dashboard";
  }
  if (
    normalized === "writer" ||
    normalized === "staff_writer" ||
    normalized === "contributor"
  ) {
    return "Writer Dashboard";
  }
  return "Reading List";
}

export function formatRoleLabel(role?: string | null): string {
  const normalized = (role || "reader").toLowerCase().trim();
  if (normalized === "super_admin") return "Super Admin";
  if (normalized === "staff_writer") return "Staff Writer";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}
