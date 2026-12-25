# Arquitetura

## Camadas

- `src/app`: rotas. Páginas buscam dados e compõem componentes.
- `src/features/<domínio>`: schemas, Server Actions, consultas e componentes do domínio.
- `src/services`: casos de uso que cruzam domínios.
- `src/lib`: infraestrutura (Supabase, IA, permissões, validações, formatação).
- `src/components`: interface reutilizável; `ui/` contém os componentes shadcn/ui.

## Isolamento entre empresas

A segurança está no banco; a interface apenas a reflete.

1. **RLS em todas as tabelas** e privilégios concedidos um a um. `anon` não acessa nenhuma tabela.
2. **FKs compostas com `organization_id`:** um registro não pode apontar para cliente, etapa ou responsável de outra empresa.
3. **`organization_id` imutável** por gatilho, mesmo para quem participa de duas empresas.
4. **O servidor define a organização** pela participação do usuário (`requireOrganization`), nunca por parâmetro do navegador.
5. **Autoria** (`created_by`) é carimbada pelo banco.

### Permissões

| Recurso | Ler | Criar | Editar | Excluir |
|---|---|---|---|---|
| Perfil | próprio e colegas | gatilho | próprio nome | com a conta |
| Organização | membros | cadastro ou `create_organization` | owner, admin (nome) | owner |
| Membros | membros | negado (futuro convite) | owner; admin, exceto owners | idem, ou o próprio membro |
| Clientes, leads, negócios | membros | gestores; seller em seu nome | gestores; seller, os seus | gestores |
| Atividades | membros | gestores; seller em seu nome | gestores; seller, as suas | gestores; seller, as suas |
| Funis e etapas | membros | gestores | gestores | gestores |
| Notas | membros | em seu nome | autor | autor, owner, admin |
| Conversas de IA | dono da conversa | dono | dono | dono |
| Mensagens de IA | dono da conversa | dono, só como `user` | negado | com a conversa |
| Assinatura, consumo, auditoria | owner, admin | servidor/gatilhos | negado | negado |

Gestores = owner, admin e manager. "Negado" significa ausência deliberada de política e de privilégio.
**Decisão de produto:** todo seller vê os clientes e negócios da empresa inteira, mas só edita os seus.

## Decisões

- **Cadastro atômico:** um gatilho em `auth.users` cria perfil, organização, owner, assinatura e funil na mesma transação.
  Contas sem empresa são levadas a `/criar-empresa`.
- **Último owner protegido:** não pode sair, ser rebaixado nem ter a conta excluída enquanto a organização existir.
- **Sem cliente Supabase no navegador:** permite cookies `httpOnly`. Tudo passa por Server Components e Server Actions.
- **Auditoria sem valores:** guarda quais campos mudaram, não o conteúdo, para não replicar dados pessoais (LGPD).
- **Indicadores em SQL** (`dashboard_metrics`, `dashboard_monthly_sales`): somas exatas em `NUMERIC`, sob a RLS de quem consulta.
- **Uma organização por usuário na interface.** O banco aceita várias; o seletor virá com os convites.
- **Fuso e moeda** da interface são fixos em `America/Sao_Paulo` e BRL; o banco já os guarda por organização.
- **`.env.production` versionado:** contém só os três valores públicos de produção, para publicar sem configurar a hospedagem.
  Segredos ficam no painel da hospedagem. Ao criar um ambiente de homologação, mova também estes valores para lá.
- **Versões fixadas:** TypeScript 6.0 (o ESLint do Next.js ainda não aceita o 7) e ESLint 9 (`eslint-plugin-react` não aceita o 10).
- **`supabase/config.jsonc`** substitui o `config.toml`: é o formato gerado pela CLI atual.
- **Clientes:** documento e telefone são gravados sem pontuação e formatados só na tela. O CNPJ aceita o formato alfanumérico.
  Excluir um cliente apaga suas notas e atividades; negócios e leads continuam, sem o vínculo.
- **Busca:** todo texto digitado passa por `containsPattern` antes de entrar em um filtro `or()` do PostgREST.
- **Dinheiro:** o formulário envia texto; `parseMoney` o converte para decimal com duas casas, e `sumMoney` soma em centavos.
- **Negócios:** mover, ganhar e perder só valem para negócio ainda aberto, e reabrir só para encerrado. A condição vai na própria
  atualização, então uma aba desatualizada não sobrescreve o que outra pessoa fez.
- **Funil:** exibe até 1.000 negócios abertos (limite da API) e avisa quando há mais. Ao se aproximar disso, somar por etapa no banco.
- **Datas com hora:** o formulário trabalha no horário do Brasil e `localToIso` converte para UTC antes de gravar. O fuso é fixo no
  código (`TIME_ZONE`); atender outro fuso exige usar `organizations.timezone` também na interface.
- **Atividades:** o cliente do negócio prevalece: é preenchido quando falta, e um cliente diferente é recusado.

## IA

`AIProvider` (`src/lib/ai/types.ts`) é o contrato neutro. `runAITask` (`src/services/ai-service.ts`) valida a entrada e executa
as tarefas de `src/features/ai/tasks.ts`. `getAIProvider()` falha de propósito: não há fornecedor nem chamada paga.
Para integrar a Anthropic, crie um adaptador em `src/lib/ai/`, leia a chave só no servidor e registre o uso em `usage_records`.

## Antes de receber clientes pagantes

- **Limite de tentativas por IP:** como o login passa pelo servidor, o Supabase vê o IP da aplicação, não o do usuário.
  Um grupo grande de acessos pode atingir o limite compartilhado. Configure o repasse do IP ou um limitador próprio.
- **SMTP próprio:** o envio de e-mail padrão do Supabase é restrito e serve só para testes.
- **CAPTCHA no cadastro**, já que cada cadastro cria uma organização.
- Convites de equipe, exclusão de conta, termos de uso e política de privacidade.
- Backups, monitoramento de erros e integração contínua executando `npm run check`.
