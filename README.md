# CleanNoise MCP Server

[![CleanNoise MCP connector](https://glama.ai/mcp/connectors/app.cleannoise/cleannoise/badges/score.svg)](https://glama.ai/mcp/connectors/app.cleannoise/cleannoise)

Remove background noise and echo from audio and video files from inside your AI agent.

[CleanNoise](https://www.cleannoise.app) is an AI noise removal service. This is its remote [Model Context Protocol](https://modelcontextprotocol.io) server: an agent such as Claude Code, Cursor, Windsurf or anything built on an agent SDK can upload or import a file, clean it and download the result on its own, paid with your CleanNoise credits by the second.

- **Endpoint:** `https://www.cleannoise.app/api/mcp` (Streamable HTTP)
- **Auth:** `Authorization: Bearer <API key>`, create a key at [cleannoise.app/account](https://www.cleannoise.app/account)
- **Official MCP Registry:** [`app.cleannoise/cleannoise`](https://registry.modelcontextprotocol.io/v0.1/servers?search=app.cleannoise)
- **Full guide:** [cleannoise.app/mcp](https://www.cleannoise.app/mcp)
- **Glama:** [glama.ai/mcp/connectors/app.cleannoise/cleannoise](https://glama.ai/mcp/connectors/app.cleannoise/cleannoise), where you can browse the tools, check the server's health and quality score, and try it in the [MCP Inspector](https://glama.ai/mcp/inspector)

This repository holds setup snippets, a ready-to-paste agent prompt and examples. The server itself is hosted, so there is nothing to install or run.

## Quick start

1. Sign in at [cleannoise.app](https://www.cleannoise.app), open your account page and create an API key. Copy the key and its webhook secret when they are shown, they appear only once.
2. Add the server to your agent (below).
3. Ask your agent to clean a file, for example: *"Remove the background noise from ./interview.mp3 and save it as interview-clean.mp3"*.

### Claude Code

```bash
claude mcp add --transport http cleannoise https://www.cleannoise.app/api/mcp --header "Authorization: Bearer YOUR_API_KEY"
```

### Cursor, Windsurf and other clients with a JSON config

See [`examples/mcp.json`](examples/mcp.json):

```json
{
  "mcpServers": {
    "cleannoise": {
      "type": "http",
      "url": "https://www.cleannoise.app/api/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_API_KEY"
      }
    }
  }
}
```

### Clients that only support stdio

```bash
npx mcp-remote https://www.cleannoise.app/api/mcp --header "Authorization: Bearer YOUR_API_KEY"
```

### Your own agent code

See [`examples/agent-sdk.ts`](examples/agent-sdk.ts) for the Claude Agent SDK. Any framework that can talk to a Streamable HTTP MCP server with a custom header works the same way.

### Tell your agent how to use it

[`AGENT_PROMPT.md`](AGENT_PROMPT.md) is a short set of instructions you can paste into your agent's system prompt, `CLAUDE.md` or `AGENTS.md`. It covers checking the balance first, estimating before long files and never spending credit on files you did not ask for.

## Tools

| Tool | Input | What it does |
| --- | --- | --- |
| `get_account` | none | Plan, credit balance in seconds, upload and duration limits, supported formats. |
| `create_upload` | `filename`, `content_type`, `size_bytes` | Returns a `file_id` and a presigned `upload_url`. PUT the raw bytes there. |
| `import_url` | `url`, `filename` (optional) | Imports a public http(s) link, such as a direct link or a Dropbox share. |
| `estimate` | `file_id` or `source_url` | Duration, credit cost and whether your balance covers it. Spends nothing. |
| `clean_audio` | `file_id` or `source_url`, `mode`, `loudness`, `eq`, `file_name`, `webhook_url` | Starts a job and returns a `job_id`. Spends credit, refunded automatically if the job fails. |
| `get_job` | `job_id`, `wait_seconds` (0 to 50) | Status, and when ready the `download_url`, other formats and the alternate mode. |
| `list_jobs` | `limit` (optional) | Your recent jobs, newest first. |

Options for `clean_audio`:

- `mode`: `denoised` (default, keeps the room sound natural) or `enhanced` (also removes echo and reverb, for echoey or muffled recordings)
- `loudness`: `true` evens out the volume
- `eq`: `voice`, `podcast` or `warm`

A typical run is `get_account`, then `create_upload` or `import_url`, then `estimate`, `clean_audio`, `get_job` until ready, then a plain GET on `download_url`.

## Input and output

- Audio and video files up to 500 MB and 90 minutes.
- Audio results download as WAV, MP3, M4A or FLAC. Video results keep the picture with the cleaned audio, and can also be fetched as MP4 or MOV.
- Results are kept for 48 hours, then deleted.

## Pricing

One second of credit per second of media, from the same balance as the website. A 10 minute file costs 10 minutes of credit.

- Credit packs: $3.99 for 2 hours, $6.99 for 5 hours, credits never expire
- CleanNoise Pro: 15 hours a month, $9.99/mo billed annually or $11.99 monthly

Failed jobs are refunded automatically. Current prices are on [cleannoise.app/pricing](https://www.cleannoise.app/pricing).

## Webhooks

Instead of polling, pass `webhook_url` (public https) to `clean_audio`. When the job finishes, CleanNoise sends a POST whose body is the `get_job` result plus `type` (`job.ready` or `job.failed`).

Requests follow the [Standard Webhooks](https://www.standardwebhooks.com) format with the headers `webhook-id`, `webhook-timestamp` and `webhook-signature` (`v1,<base64 HMAC-SHA256>`), signed with the webhook secret of your API key. `webhook-id` is `job_id:status`, so you can dedupe on it. See [`examples/verify-webhook.mjs`](examples/verify-webhook.mjs). If nothing arrives within 30 minutes, call `get_job`: it is always the source of truth.

## Limits

- 60 calls per minute per API key. `get_job` can wait up to 50 seconds per call, so polling uses very few calls.
- Clients must be able to send a custom `Authorization` header. One-click OAuth for chat apps is planned.

## Privacy

Files are used only to produce your result, are never sold or shared, and are deleted automatically after 48 hours. Download links are unguessable, so treat them as private. See the [privacy policy](https://www.cleannoise.app/privacy).

## Support

Questions or problems: contact@cleannoise.app, or open an issue in this repository.

## License

The examples and snippets in this repository are MIT licensed, see [LICENSE](LICENSE). The CleanNoise service itself is a paid hosted product.
