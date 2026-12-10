import { redirect } from "next/navigation";

/** Public registration is disabled. Use the seeded admin login. */
export default function RegisterPage() {
  redirect("/login");
}
