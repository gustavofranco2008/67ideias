const PUBLIC_PATHS = ["/login", "/cadastro", "/recuperar-senha", "/auth/confirm"]

/** Tudo é privado por padrão; rotas públicas são listadas explicitamente. */
export function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.includes(pathname)
}
