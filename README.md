# Voxel Agent Office Starter

A local-first isometric office for observing AI agents, sending a brief to a producer, and reviewing writing, storyboard, and QA handoffs. The animated coworkers and their Tagalog dialogue are scripted; the team status and draft results come from Paseo when connected.

## Run it locally

You need Git and Node.js 22.12+ (Node 24 LTS is a good default). The demo does not need a model, an account, or Paseo.

```bash
git clone https://github.com/markpedong/voxel-agent-office-starter.git
cd voxel-agent-office-starter
npm ci
npm run build:ui
OFFICE_DEMO=1 npm start
```

Open [http://127.0.0.1:3103/](http://127.0.0.1:3103/). **Office** shows the building; **Teams** shows agents; **Tasks** shows draft handoffs and the board when a workspace is enabled. Append `#quiet-office` to hide scripted staff. The office respects reduced motion and has a remembered light/dark setting. `npm test` runs the regression suite without creating agents.

To make your own copy, use **Fork** on GitHub and copy the URL from **Code → HTTPS**. Run `npm run build:ui` again after editing files under `ui/`. Stop the server with Ctrl+C.

## Connect your own agents

1. Install and start [Paseo](https://github.com/getpaseo/paseo), and install and sign in to one of its [supported agent providers](https://github.com/getpaseo/paseo/blob/main/public-docs/supported-providers/index.md) on the same computer. Examples include Codex, Claude Code and OpenCode. The office itself does not handle provider credentials.
2. Create a dedicated test workspace in Paseo and copy its workspace ID (it starts with `wks_`). If you only want the Teams status display, no workspace or producer ID is required. Visible agents need an `office` label: `drama` (Drama), `automation` (Automation), or `stories` (Stories). The label is independent of which provider the agent uses.
3. Run the office **without** demo mode. For example:

```bash
OFFICE_PASEO_BIN="$(command -v paseo)" \
OFFICE_DRAFT_WORKSPACE="wks_REPLACE_ME" \
OFFICE_DRAFT_PROVIDER="claude" \
npm start
```

Replace the workspace placeholder with your actual ID and `claude` with a provider ID available in your Paseo setup, such as `codex`, `opencode`, or a configured custom provider. Optional `OFFICE_DRAFT_MODEL` and `OFFICE_DRAFT_MODE` pin choices for that provider; leave them unset to use its defaults. Use a dedicated workspace and restrictive tool settings for draft work. This example does not start any agent until you submit a draft.

| Setting | Purpose |
| --- | --- |
| `OFFICE_PASEO_BIN` | Path to the Paseo executable. Defaults to `~/.local/bin/paseo`. |
| `OFFICE_PRODUCER_ID` | Optional UUID of an existing Paseo agent to receive briefs in **Teams**. That agent keeps its own provider. |
| `OFFICE_DRAFT_WORKSPACE` | Optional dedicated Paseo workspace ID for the **Tasks** writing → storyboard → QA chain. |
| `OFFICE_DRAFT_PROVIDER` | Agent provider for the draft chain. Defaults to `codex`. |
| `OFFICE_DRAFT_MODEL`, `OFFICE_DRAFT_MODE` | Optional override of the selected provider's default model and mode. |
| `OFFICE_ROOM_NAMES` | Optional JSON map with `drama`, `automation` and `stories` display names. |
| `OFFICE_PORT` | Local owner port. Defaults to 3103. |
| `OFFICE_AIR_BIND`, `OFFICE_AIR_CLIENT`, `OFFICE_AIR_PORT` | Optional trusted-LAN viewer: exact host and permitted client IPs, port 3104 by default. View only. |

The task chain is intentionally a bounded text workflow, not a general-purpose agent orchestrator. It passes previous outputs to the next stage and stops for review if a stage fails. The standby desk prepares a draft idea and checklist and optionally checks loopback n8n health; it never starts inference, rendering, or publishing on its own.

## Privacy

The owner interface is loopback-only. Do not port-forward either listener or expose the office to the Internet. The optional LAN viewer never gets briefs, stage text, credentials, or write access. Draft receipts and local provider configuration belong outside Git (the app stores draft state in the ignored `.local/` directory). Do not commit API keys, logs, production media, or workspace IDs. The Office Life characters do not represent real agents.

## Contributing and credits

React, [shadcn/ui](https://ui.shadcn.com/docs), Tailwind, and Vite power the navigation; the art is drawn in Canvas. [Munder Difflin Hive](https://github.com/HarnessMD/munder-difflin/blob/main/HIVE.md) was a reference for the board and handoff flow; this is an independent implementation. The bundled shadcn Button is adapted from its official registry; see [its license](ui/SHADCN-LICENSE.md).

Keep changes scoped and tested. Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) such as `fix(office): keep motion outside solid furniture`.

This public starter is MIT-licensed. See [LICENSE](LICENSE).
