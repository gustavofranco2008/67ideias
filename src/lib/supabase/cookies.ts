import type { CookieOptionsWithName } from "@supabase/ssr"

/** httpOnly é possível porque só o servidor fala com o Supabase; não há cliente no navegador. */
export function sessionCookieOptions(siteUrl: string): CookieOptionsWithName {
  return { httpOnly: true, secure: siteUrl.startsWith("https://"), sameSite: "lax", path: "/" }
}
