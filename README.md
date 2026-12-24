# 67Ideias

Plataforma SaaS B2B multiempresa de inteligência comercial. Esta é a fundação: autenticação, organizações,
banco com isolamento por RLS, dashboard, navegação, Clientes, Oportunidades e Funil. Leads, Assistente IA e Atividades
têm tabelas e permissões prontas, mas as telas ainda são estados vazios.

**Tecnologias:** Next.js 16 (App Router), TypeScript estrito, Tailwind CSS 4, shadcn/ui, Supabase, React Hook Form, Zod, Recharts.

## Instalação com um projeto no Supabase

Requer Node.js 22.12 ou superior.

1. Instale as dependências e crie o arquivo de ambiente:

   ```bash
   npm install
   cp .env.example .env.local
   ```

2. Crie um projeto em [supabase.com](https://supabase.com/dashboard) e preencha o `.env.local`:

   | Variável | Onde obter |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Botão **Connect** do projeto |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Project Settings > API Keys**, chave publicável (`sb_publishable_…`) ou a antiga `anon` |
   | `NEXT_PUBLIC_SITE_URL` | URL da aplicação; em desenvolvimento, `http://localhost:3000` |

   As chaves `service_role`/secreta e da Anthropic não são usadas nesta etapa. Não as informe.

3. Crie as tabelas. O primeiro comando abre o login no navegador; o `ref` do projeto está na URL do painel.
   O `db push` pede a senha do banco definida na criação do projeto.

   ```bash
   npx supabase login
   npx supabase link --project-ref SEU_PROJECT_REF
   npm run db:push
   ```

4. Em **Authentication**, no painel do Supabase:

   - **URL Configuration:** Site URL `http://localhost:3000` e Redirect URL `http://localhost:3000/**` (depois, também o domínio de produção).
   - **Sign In / Providers > Email:** mantenha *Confirm email* ligado, senha mínima de 10 caracteres e *Secure password change* ligado.
   - **Email Templates:** cole `supabase/templates/confirmation.html` em *Confirm signup* e `recovery.html` em *Reset password*.
     Sem isso os links também funcionam, mas só no mesmo navegador em que foram pedidos.

5. Inicie e crie sua conta em <http://localhost:3000/cadastro>:

   ```bash
   npm run dev
   ```

## Alternativa: Supabase local

Requer Docker. As configurações do passo 4 já estão em `supabase/config.jsonc`.

```bash
npm run db:start
```

Copie a URL e a chave publicável exibidas para o `.env.local`. Os e-mails aparecem em <http://localhost:54324>.

## Comandos

| Comando | Uso |
|---|---|
| `npm run check` | TypeScript, lint e testes |
| `npm run test:unit` / `test:integration` | Testes separados; os de integração aplicam as migrations em um PostgreSQL embutido |
| `npm run build` / `npm start` | Produção |
| `npm run db:reset` | Recria o banco **local** |
| `npm run db:types` | Regenera `src/types/database.ts` a partir do banco local |

Mudanças no banco: crie uma nova migration (`npx supabase migration new nome`), nunca edite uma já aplicada.

Decisões técnicas, matriz de permissões e pendências para produção: [docs/ARQUITETURA.md](docs/ARQUITETURA.md).
