import { redirect } from "next/navigation";

/**
 * Public registration page — redirects to Reader-only registration mode.
 * Non-reader stakeholder accounts (Admin, Writer, Contributor) are created
 * manually by an Admin inside the Admin Dashboard.
 */
export default function RegisterPage() {
  redirect("/login?mode=register");
}
