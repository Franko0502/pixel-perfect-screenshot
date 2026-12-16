<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Casa Tibia: project rules

- All diagnosis logic lives in `src/lib/casa-tibia/diagnostico.ts` behind `diagnosticar(respuestas)`; screens only render the returned `Diagnostico`. Why: the simulated rules will be swapped for real AI without touching the UI.
- Business numbers (UF value, firewood price, costs, subsidy limits) are read only from `src/lib/casa-tibia/config.ts`, never hard-coded in components. Why: the owner changes them in one place.
- Money is formatted with `src/lib/casa-tibia/formato.ts` (UF with pesos beside it). Why: one Chilean format everywhere.
- The flow is one route (`/`) whose state lives in `src/hooks/use-revision.ts`; screen order comes from `PANTALLAS`. Why: answers must survive "Volver".
- Copy that differs in companion mode goes through `src/lib/casa-tibia/textos.ts`. Why: one switch changes every text.
- Rules in `diagnostico.ts` are covered by `src/test/diagnostico.test.ts`; update the test with any rule change.
