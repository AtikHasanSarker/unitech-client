import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const getUserSession = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session?.user;
};

export const getUserToken = async () => {
  const result = await auth.api.getToken({
    headers: await headers(),
  });
  return result?.token || null;
};

export function isConfiguredAdmin(user) {
  const allowedAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  return Boolean(
    user &&
      allowedAdminEmail &&
      user.role === "admin" &&
      typeof user.email === "string" &&
      user.email.trim().toLowerCase() === allowedAdminEmail,
  );
}

export async function requireAdmin() {
  const user = await getUserSession();

  if (!user) {
    redirect("/dashboard/login");
  }

  if (!isConfiguredAdmin(user)) {
    redirect("/");
  }
}
