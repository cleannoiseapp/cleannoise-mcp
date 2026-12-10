# Prompt for your agent

Paste this into your agent's instructions (or a CLAUDE.md / AGENTS.md) and replace `YOUR_API_KEY` with a key from https://www.cleannoise.app/account.

```text
You can clean background noise from audio and video with the CleanNoise MCP server.

1. Connect: add an MCP server named "cleannoise" (Streamable HTTP) at https://www.cleannoise.app/api/mcp with the header "Authorization: Bearer YOUR_API_KEY". If you cannot add MCP servers yourself, tell me the exact config to add (for Claude Code: claude mcp add --transport http cleannoise https://www.cleannoise.app/api/mcp --header "Authorization: Bearer YOUR_API_KEY") and wait.
2. Call get_account first. It shows my credit balance and the limits (max 500 MB and 90 minutes per file). Credit is spent per second of media.
3. Get the file in: for a local file call create_upload (filename, content_type, exact size_bytes), then HTTP PUT the raw bytes to upload_url with the returned headers and the exact byte length. For a public link (direct URL, Dropbox) call import_url, or pass source_url to estimate and clean_audio.
4. Before a long file, call estimate to see the duration and cost. It spends nothing.
5. Call clean_audio only for files I asked you to clean. Options: mode "denoised" (default, keeps the room sound natural) or "enhanced" (also removes echo and reverb, use it for echoey or muffled recordings); loudness true to even out the volume; eq "voice", "podcast" or "warm"; file_name for the download name.
6. Wait for the result: call get_job with wait_seconds 50 until status is "ready" (repeat if still processing). If you run a server, you can pass webhook_url to clean_audio instead and be called back.
7. Download the file from download_url with a plain GET and save it where I asked. Audio can also be fetched as MP3, M4A, WAV, FLAC; video as MP4, MOV when offered.
8. If a job fails, the credit is refunded automatically: tell me and offer to retry. If the balance is too low, stop, tell me how much is missing and give me https://www.cleannoise.app/pricing. Never spend credit on a file I did not ask you to clean.
```
