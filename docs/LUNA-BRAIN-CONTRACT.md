# Luna brain integration — 2026-11-25

The existing `/api/shop/reading` remains the product entry. JSON requests and preview receipts are backward compatible. The model is `gpt-6-luna`, Responses, `reasoning.effort=high`, `tool_choice=auto`, `store=false`. No model fallback, retry, fixed outline, output length policy or manuscript rewriting.

## Wire and continuation

The server separates the developer role/persona from the current user question. Model-selected `calculate_saju`, `calculate_periods` and `get_selected_cards` receive strict JSON arguments. Functions are bound to the current validated input, not arbitrary customer identifiers. The server returns real calculator/selected-card results and preserves all provider output items, including encrypted reasoning and assistant phase, across tool turns. Web/file search and code interpreter are native provider tools. Tool search loads deferred period/card definitions.

`context` may contain a previous receipt's `access.sealed` envelope. The server authenticates it with the owner cookie and encryption, verifies product and subject identity, and sends the saved conversation along with the new question. Other customer or different subject contexts are rejected. Context is explicitly rejected at the operational size ceiling rather than silently summarized. Previously saved manuscripts remain readable. Previous photos are never stored as conversation history or re-sent implicitly.

## Streaming contract for the separate UI workspace

`Accept: text/event-stream` opts into SSE. Events: `progress` (started/tool/writing), `receipt` (same protected JSON result), `error`. Normal JSON behavior remains available. Provider output is streamed internally. Paid manuscript deltas are **not** leaked before the completed manuscript's preview boundary is known. This change does not redesign the UI or claim the separate UI has adopted progress events. Retry an interrupted HTTP request only after checking saved state; there is no cross-instance exactly-once guarantee.

## Storage and accounting

One completed manuscript is stored and reused for preview/full reading. Actual request bodies and provider responses are retained in the owner-encrypted artifact; image payloads and opaque reasoning ciphertext are redacted in the audit copy. Full provider reasoning is not decoded. Preview JSON removes traces and conversation. Tokens are aggregated across tool turns including cache writes and reasoning (already part of output). Tool cost is an estimate; container billing is reported unknown unless separately reconciled. No invoice claim. Errors are not converted to canned readings.

The existing instance-local cache, owner-bound encrypted browser persistence, SSO and rate controls remain. These are not durable global job locks. Each reading has a 270-second deadline and a 12-turn loop circuit breaker; reaching one is an explicit failure, not a completed or shortened manuscript.

## Knowledge and operational exclusions

File Search uses only server-configured vector stores (`LUNA_KNOWLEDGE_STORE_IDS`). The initial corpus is attributed public-domain classical material, not a model-authored interpretation table or manuscript example. Seven-day inactivity expiry limits unattended resource retention. A protected, expiring administrator setup endpoint manages the test corpus. Customer uploads cannot select arbitrary vector stores.

No authorized, relevant external MCP endpoint has been identified. MCP is not exposed through client-provided URLs or credentials. Unrelated OpenAI documentation MCP is not registered just to inflate tool coverage. Shell, patches, computer use and image generation are not appropriate permissions for this reading service. Structured function arguments are used; final manuscript JSON schemas are not imposed. Batch/background/Realtime/voice/image generation are not part of the interactive reading contract.

Official references: [model](https://developers.openai.com/api/docs/models/gpt-6-luna), [reasoning](https://developers.openai.com/api/docs/guides/reasoning), [function calls](https://developers.openai.com/api/docs/guides/function-calling), [tool search](https://developers.openai.com/api/docs/guides/tools-tool-search), [file search](https://developers.openai.com/api/docs/guides/tools-file-search), [MCP](https://developers.openai.com/api/docs/guides/tools-connectors-mcp), [streaming](https://developers.openai.com/api/docs/guides/streaming-responses), [pricing](https://developers.openai.com/api/docs/pricing).
