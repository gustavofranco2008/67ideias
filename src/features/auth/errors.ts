const MESSAGES: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos.",
  email_not_confirmed: "Seu e-mail ainda não foi confirmado. Enviamos um novo link para você.",
  weak_password: "Esta senha é fraca. Escolha outra, com pelo menos 10 caracteres.",
  same_password: "A nova senha precisa ser diferente da atual.",
  over_email_send_rate_limit: "Muitos e-mails enviados. Aguarde alguns minutos e tente de novo.",
  over_request_rate_limit: "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
  signup_disabled: "Novos cadastros estão desativados no momento.",
  email_address_invalid: "Este e-mail não é aceito. Use outro endereço.",
  email_address_not_authorized: "O envio de e-mails ainda está em modo de teste e só atende a equipe do projeto.",
  reauthentication_needed: "Por segurança, peça um novo link de recuperação de senha.",
}

export function authErrorMessage(code: string | undefined) {
  return (code && MESSAGES[code]) || "Não foi possível concluir agora. Tente novamente em instantes."
}
