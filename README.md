# Unetflow Task MVP

Aplicativo de Gestão de Tarefas e Produtividade para Supervisores e Coordenadores.

**Stack:** Next.js 14 (App Router) + Supabase + Tailwind CSS + @dnd-kit

---

## Pré-requisitos

- Node.js 18+
- Supabase local (`supabase start`) ou projeto no Supabase Cloud

---

## Configuração local

1. **Clone o repositório e instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente** — crie `.env.local` na raiz:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key_local
   SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key_local
   ```

3. **Aplique o schema no Supabase:**
   - Acesse o painel local: `http://localhost:54323`
   - Abra o **SQL Editor** e cole o conteúdo de `supabase/schema.sql`
   - Execute

4. **Crie o primeiro Coordenador:**
   - Em Authentication → Users, crie um usuário (email/senha)
   - No SQL Editor, execute substituindo pelo UUID e email reais:
   ```sql
   INSERT INTO public.profiles (id, name, email, role)
   VALUES ('UUID_DO_USUARIO', 'Nome Coordenador', 'email@empresa.com', 'COORDINATOR');
   ```

5. **Inicie o servidor:**
   ```bash
   npm run dev
   ```
   Acesse: `http://localhost:3000`

---

## Fluxo de uso

1. **Coordenador** faz login e cadastra Supervisores em **Admin → Supervisores**
2. Cria **Equipes** em Admin → Equipes
3. Cria **Templates de Checklist** em Admin → Checklists (para Acompanhamento de Equipe)
4. **Supervisor** faz login e cria tarefas em **Nova Tarefa**
5. O Kanban exibe as tarefas em colunas — mover para "Em andamento" inicia o cronômetro automaticamente
6. O **Dashboard** mostra métricas dos últimos 30 dias

---

## Deploy (Vercel + Supabase Cloud)

1. Crie projeto no [Supabase Cloud](https://supabase.com) (região `sa-east-1` — São Paulo)
2. Aplique `supabase/schema.sql` no SQL Editor do Cloud
3. Configure `Authentication → Settings → Site URL` com a URL do Vercel
4. Importe o repositório no [Vercel](https://vercel.com) e configure as variáveis:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Execute o INSERT do Coordenador no SQL Editor do Cloud

---

## Estrutura de pastas

```
src/
├── app/
│   ├── (app)/                  # Rotas autenticadas
│   │   ├── dashboard/          # Dashboard + loading skeleton
│   │   ├── agenda/             # Agenda por dia + loading skeleton
│   │   ├── kanban/             # Kanban + loading skeleton
│   │   ├── tasks/
│   │   │   ├── new/            # Criar tarefa + loading skeleton
│   │   │   └── [id]/           # Detalhe/edição da tarefa
│   │   └── admin/              # Páginas de administração (Coordenador)
│   ├── (auth)/                 # Login
│   └── api/                    # Rotas de API (tasks, timer, admin, dashboard)
├── components/
│   ├── admin/                  # Clientes admin (supervisores, equipes, checklists)
│   ├── badges/                 # CounterBadges
│   ├── dashboard/              # DashboardClient
│   ├── kanban/                 # KanbanBoard + KanbanColumn
│   ├── layout/                 # Header
│   ├── tasks/                  # TaskForm + TimerButton + ChecklistRenderer
│   └── ui/                     # Button, Card, Input, Select, Textarea
├── lib/
│   ├── auth/                   # role.ts (getMyProfile, requireAuth)
│   ├── constants/
│   │   └── labels.ts           # Traduções PT-BR de enums
│   ├── queries/                # dashboard.ts, tasks.ts
│   ├── supabase/               # client.ts, server.ts, middleware.ts
│   ├── types.ts
│   └── utils/time.ts
└── styles/globals.css
```
