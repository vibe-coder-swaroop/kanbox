# Kanbox

**Run many coding agents in parallel, each on its own branch, and review every change before it merges.**

Kanbox is a self-hosted workspace for Claude Code, Codex, Gemini CLI, OpenCode, GitHub Copilot, Amp, Cursor and other coding agents. Plan work as issues, start a workspace per task, watch the agents work, then review the diffs and merge.

> Kanbox is a fork of [Vibe Kanban](https://github.com/BloopAI/vibe-kanban) by BloopAI, which is being sunset. It is maintained independently and is not affiliated with or endorsed by BloopAI.

[![Test](https://github.com/vibe-coder-swaroop/kanbox/actions/workflows/test.yml/badge.svg)](https://github.com/vibe-coder-swaroop/kanbox/actions/workflows/test.yml)

![](packages/public/vibe-kanban-screenshot-overview.png)

## Features

- **Plan with kanban issues**: create, prioritise and assign issues on a board. Issues need the [self-hosted server](#self-hosting).
- **Run coding agents in workspaces**: each workspace gives an agent its own branch, a terminal and a dev server.
- **Review diffs and leave inline comments**: send feedback to the agent without leaving the UI.
- **Preview your app**: built-in browser with devtools, inspect mode and device emulation.
- **Switch between 10+ coding agents**: Claude Code, Codex, Gemini CLI, GitHub Copilot, Amp, Cursor, OpenCode, Droid, CCR and Qwen Code.
- **Create pull requests and merge**: open PRs with AI-written descriptions, review on GitHub, then merge.

![](packages/public/vibe-kanban-screenshot-workspace.png)

## Roadmap

Kanbox is heading towards a security-first control plane for coding agents:

- **Sandboxed runs**: each agent works in its own sandbox, with network access limited to what it needs.
- **Key-safe LLM gateway**: agents get a short-lived per-run token instead of your real API keys, with per-run budgets and usage metering.
- **Policies and approvals**: rules for delegation, merges and spending.

## Changes from Vibe Kanban

- Removed BloopAI's hosted-cloud deploy and release workflows.
- Replaced the commercial `@virtuoso.dev/message-list` with the free `react-virtuoso`.
- Removed the private `billing` dependency, so the self-hosted server builds without access to BloopAI's private repositories.
- Removed the unused `server-info` crate.

## Getting started

Kanbox isn't on npm yet: `npx vibe-kanban` installs upstream Vibe Kanban, not this fork. Run it from source:

```bash
git clone https://github.com/vibe-coder-swaroop/kanbox.git
cd kanbox
pnpm i
pnpm run dev
```

Sign in to the coding agents you want to use first; see [supported coding agents](docs/supported-coding-agents.mdx). Prerequisites and other commands are under [Development](#development).

## Self-hosting

Kanban issues, projects and team features need the self-hosted server in [`crates/remote`](crates/remote). See the [self-hosting guide](docs/self-hosting/overview.mdx) to deploy it with Docker.

## Documentation

The docs live in [`docs/`](docs). Upstream's site at [vibekanban.com/docs](https://vibekanban.com/docs) mostly still applies while it stays online.

## Contributing

Issues and pull requests are welcome. Before opening a PR, run `pnpm run check`, `pnpm run lint` and `cargo test --workspace`.

## License

Apache License 2.0; see [LICENSE](LICENSE). Kanbox is based on [Vibe Kanban](https://github.com/BloopAI/vibe-kanban) by BloopAI, also licensed under Apache 2.0.

## Development

### Prerequisites

- [Rust](https://rustup.rs/) (latest stable)
- [Node.js](https://nodejs.org/) (>=20)
- [pnpm](https://pnpm.io/) (>=8)

Additional development tools:
```bash
cargo install cargo-watch
cargo install sqlx-cli
```

Install dependencies:
```bash
pnpm i
```

### Running the dev server

```bash
pnpm run dev
```

This will start the backend and web app. A blank DB will be copied from the `dev_assets_seed` folder.

### Building the web app

To build just the web app:

```bash
cd packages/local-web
pnpm run build
```

### Build from source (macOS)

1. Run `./local-build.sh`
2. Test with `cd npx-cli && node bin/cli.js`

### Environment Variables

The following environment variables can be configured at build time or runtime:

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `POSTHOG_API_KEY` | Build-time | Empty | PostHog analytics API key (disables analytics if empty) |
| `POSTHOG_API_ENDPOINT` | Build-time | Empty | PostHog analytics endpoint (disables analytics if empty) |
| `PORT` | Runtime | Auto-assign | **Production**: Server port. **Dev**: Frontend port (backend uses PORT+1) |
| `BACKEND_PORT` | Runtime | `0` (auto-assign) | Backend server port (dev mode only, overrides PORT+1) |
| `FRONTEND_PORT` | Runtime | `3000` | Frontend dev server port (dev mode only, overrides PORT) |
| `HOST` | Runtime | `127.0.0.1` | Backend server host |
| `MCP_HOST` | Runtime | Value of `HOST` | MCP server connection host (use `127.0.0.1` when `HOST=0.0.0.0` on Windows) |
| `MCP_PORT` | Runtime | Value of `BACKEND_PORT` | MCP server connection port |
| `DISABLE_WORKTREE_CLEANUP` | Runtime | Not set | Disable all git worktree cleanup including orphan and expired workspace cleanup (for debugging) |
| `VK_ALLOWED_ORIGINS` | Runtime | Not set | Comma-separated list of origins that are allowed to make backend API requests (e.g., `https://my-vibekanban-frontend.com`) |
| `VK_ALLOWED_HOSTS` | Runtime | Not set | Comma-separated list of hostnames you open Vibe Kanban through, besides `localhost`, `*.localhost` and IP addresses (e.g., `mybox.lan,vk.example.com`). Requests with any other `Host` header get 403 |
| `VK_SHARED_API_BASE` | Runtime | Not set | Base URL for the remote/cloud API used by the local desktop app |
| `VK_SHARED_RELAY_API_BASE` | Runtime | Not set | Base URL for the relay API used by tunnel-mode connections |
| `VK_TUNNEL` | Runtime | Not set | Enable relay tunnel mode when set (requires relay API base URL) |

**Build-time variables** must be set when running `pnpm run build`. **Runtime variables** are read when the application starts.

#### Self-Hosting with a Reverse Proxy or Custom Domain

When running Vibe Kanban behind a reverse proxy (e.g., nginx, Caddy, Traefik) or on a custom domain, you must set the `VK_ALLOWED_ORIGINS` environment variable. Without this, the browser's Origin header won't match the backend's expected host, and API requests will be rejected with a 403 Forbidden error.

Set it to the full origin URL(s) where your frontend is accessible:

```bash
# Single origin
VK_ALLOWED_ORIGINS=https://vk.example.com

# Multiple origins (comma-separated)
VK_ALLOWED_ORIGINS=https://vk.example.com,https://vk-staging.example.com
```

#### Opening Vibe Kanban by Hostname

To protect against [DNS rebinding](https://en.wikipedia.org/wiki/DNS_rebinding), the server only answers requests whose `Host` header is `localhost`, a `*.localhost` name, an IP address, or a hostname you allowed. Hostnames in `VK_ALLOWED_ORIGINS` and a hostname set as `HOST` are allowed automatically.

If you open Vibe Kanban through any other hostname (for example a LAN name like `mybox.lan`, a Tailscale name, or a Cloudflare Tunnel or ngrok URL), add it to `VK_ALLOWED_HOSTS`. Otherwise every request gets 403 with a message that names this variable.

```bash
VK_ALLOWED_HOSTS=mybox.lan,vk.example.com
```

Ports are ignored. Opening Vibe Kanban by IP address (for example `http://192.168.1.20:8080` with `HOST=0.0.0.0`) needs no configuration.

### Remote Deployment

When running Vibe Kanban on a remote server (e.g., via systemctl, Docker, or cloud hosting), you can configure your editor to open projects via SSH:

1. **Access via tunnel**: Use Cloudflare Tunnel, ngrok, or similar to expose the web UI, and add the tunnel's hostname to `VK_ALLOWED_HOSTS` (see [Opening Vibe Kanban by Hostname](#opening-vibe-kanban-by-hostname))
2. **Configure remote SSH** in Settings → Editor Integration:
   - Set **Remote SSH Host** to your server hostname or IP
   - Set **Remote SSH User** to your SSH username (optional)
3. **Prerequisites**:
   - SSH access from your local machine to the remote server
   - SSH keys configured (passwordless authentication)
   - VSCode Remote-SSH extension

When configured, the "Open in VSCode" buttons will generate URLs like `vscode://vscode-remote/ssh-remote+user@host/path` that open your local editor and connect to the remote server.

See the [documentation](docs/settings/general.mdx) for detailed setup instructions.
