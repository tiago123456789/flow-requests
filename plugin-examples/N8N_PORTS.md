# n8n community nodes ported to Flow Requests

The 100 most downloaded nodes listed in [awesome-n8n](https://github.com/restyler/awesome-n8n), and the Flow Requests plugin that replaces each one. The plugins are new code, not copies of the nodes.

- 78 new plugins. Each one has an `action` setting that selects the operation, and the other fields change with it.
- REST plugins also have a `customRequest` action, unless their README says otherwise, for endpoints without an action of their own.
- Triggers were not ported: a plugin runs once per step and cannot wait for events.
- See [`plugins_available.md`](../plugins_available.md) for which plugins are published to npm.

## Checked with real input

These ran with real files, pages or servers: [`text-manipulation-plugin`](text-manipulation-plugin), [`webpage-content-extractor-plugin`](webpage-content-extractor-plugin), [`puppeteer-plugin`](puppeteer-plugin), [`mcp-client-plugin`](mcp-client-plugin), [`tesseract-ocr-plugin`](tesseract-ocr-plugin), [`document-generator-plugin`](document-generator-plugin), [`edit-image-plugin`](edit-image-plugin), [`pdfkit-plugin`](pdfkit-plugin), [`document-converter-plugin`](document-converter-plugin), [`kordoc-plugin`](kordoc-plugin), [`phone-number-plugin`](phone-number-plugin), [`ssh-plugin`](ssh-plugin), [`toon-plugin`](toon-plugin), [`openpgp-plugin`](openpgp-plugin).

The others need an account. Their tests use simulated answers, and most of the services were also contacted with an invalid key to confirm the address and the sign-in method.

## All nodes

| Rank | n8n node | Flow Requests plugin |
| ---: | --- | --- |
| 1 | `n8n-nodes-evolution-api` | [`evolution-api-plugin`](evolution-api-plugin) |
| 2 | `@elevenlabs/n8n-nodes-elevenlabs` | [`elevenlabs-plugin`](elevenlabs-plugin) |
| 3 | `n8n-nodes-chatwoot` | [`chatwoot-plugin`](chatwoot-plugin) |
| 4 | `n8n-nodes-mcp` | [`mcp-client-plugin`](mcp-client-plugin) |
| 5 | `n8n-nodes-palatine-speech` | [`palatine-speech-plugin`](palatine-speech-plugin) |
| 6 | `n8n-nodes-kommo` | [`kommo-plugin`](kommo-plugin) |
| 7 | `n8n-nodes-text-manipulation` | [`text-manipulation-plugin`](text-manipulation-plugin) |
| 8 | `n8n-nodes-elevenlabs` | [`elevenlabs-plugin`](elevenlabs-plugin) (merged) |
| 9 | `@apify/n8n-nodes-apify` | [`apify-plugin`](apify-plugin) |
| 10 | `n8n-nodes-deepseek` | [`deepseek-plugin`](deepseek-plugin) |
| 11 | `@devlikeapro/n8n-nodes-chatwoot` | [`chatwoot-plugin`](chatwoot-plugin) (merged) |
| 12 | `n8n-nodes-document-generator` | [`document-generator-plugin`](document-generator-plugin) |
| 13 | `n8n-nodes-firecrawl` | Already covered by [`firecrawl-plugin`](firecrawl-plugin) |
| 14 | `n8n-nodes-cronlytic` | Not portable: trigger only |
| 15 | `@bufferapp/n8n-nodes-buffer` | [`buffer-plugin`](buffer-plugin) |
| 16 | `@mendable/n8n-nodes-firecrawl` | Already covered by [`firecrawl-plugin`](firecrawl-plugin) |
| 17 | `n8n-nodes-webpage-content-extractor` | [`webpage-content-extractor-plugin`](webpage-content-extractor-plugin) |
| 18 | `n8n-nodes-rd-station-crm` | [`rd-station-crm-plugin`](rd-station-crm-plugin) |
| 19 | `n8n-nodes-pdfkit` | [`pdfkit-plugin`](pdfkit-plugin) |
| 20 | `n8n-nodes-evolution-go` | [`evolution-go-plugin`](evolution-go-plugin) |
| 21 | `@langfuse/n8n-nodes-langfuse` | [`langfuse-plugin`](langfuse-plugin) |
| 22 | `n8n-nodes-browserflow` | [`browserflow-plugin`](browserflow-plugin) |
| 23 | `n8n-nodes-aiscraper` | [`parsera-plugin`](parsera-plugin) |
| 24 | `n8n-nodes-transcript-lol` | [`transcript-lol-plugin`](transcript-lol-plugin) |
| 25 | `@devlikeapro/n8n-nodes-waha` | [`waha-plugin`](waha-plugin) |
| 26 | `n8n-nodes-merge` | [`merge-agent-handler-plugin`](merge-agent-handler-plugin) |
| 27 | `n8n-nodes-globals` | Not needed: use Env Data (`{{this.state.envData.NAME}}`) |
| 28 | `n8n-nodes-openpix` | [`openpix-plugin`](openpix-plugin) |
| 29 | `n8n-nodes-instagram-token` | [`instagram-plugin`](instagram-plugin) |
| 30 | `@asaasbr/n8n-nodes-asaas` | [`asaas-plugin`](asaas-plugin) |
| 31 | `n8n-nodes-pdfco` | [`pdf-co-plugin`](pdf-co-plugin) |
| 32 | `n8n-nodes-thang-zalo-app` | Not portable: needs a login session that stays open |
| 33 | `n8n-nodes-pdfvector` | [`pdf-vector-plugin`](pdf-vector-plugin) |
| 34 | `@aldinokemal2104/n8n-nodes-gowa` | [`gowa-plugin`](gowa-plugin) |
| 35 | `n8n-nodes-templated` | [`templated-plugin`](templated-plugin) |
| 36 | `@mookielianhd/n8n-nodes-instagram` | [`instagram-plugin`](instagram-plugin) (merged) |
| 37 | `@onyxsoft/n8n-nodes-netvy` | [`netvy-plugin`](netvy-plugin) |
| 38 | `n8n-nodes-jev` | [`jev-plugin`](jev-plugin) |
| 39 | `@tavily/n8n-nodes-tavily` | [`tavily-plugin`](tavily-plugin) |
| 40 | `n8n-nodes-scavio` | [`scavio-plugin`](scavio-plugin) |
| 41 | `n8n-nodes-browserbase` | [`browserbase-plugin`](browserbase-plugin) |
| 42 | `n8n-nodes-edit-image-plus` | [`edit-image-plugin`](edit-image-plugin) |
| 43 | `n8n-nodes-scraperapi-official` | [`scraper-api-plugin`](scraper-api-plugin) |
| 44 | `@splainez/n8n-nodes-phonenumber-parser` | [`phone-number-plugin`](phone-number-plugin) |
| 45 | `n8n-nodes-resend` | [`resend-plugin`](resend-plugin) |
| 46 | `n8n-nodes-stevomanager` | [`stevomanager-plugin`](stevomanager-plugin) |
| 47 | `@brave/n8n-nodes-brave-search` | [`brave-search-plugin`](brave-search-plugin) |
| 48 | `@mbakgun/n8n-nodes-slack-socket-mode` | Not portable: trigger only (Slack Socket Mode) |
| 49 | `n8n-nodes-chat-data` | [`chat-data-plugin`](chat-data-plugin) |
| 50 | `n8n-nodes-ryze-api` | [`ryze-api-plugin`](ryze-api-plugin) |
| 51 | `n8n-nodes-qdrant` | [`qdrant-plugin`](qdrant-plugin) |
| 52 | `n8n-nodes-htmlcsstopdf` | [`html-css-to-pdf-plugin`](html-css-to-pdf-plugin) |
| 53 | `n8n-nodes-evo-go` | [`evolution-go-plugin`](evolution-go-plugin) (merged) |
| 54 | `@mazix/n8n-nodes-converter-documents` | [`document-converter-plugin`](document-converter-plugin) |
| 55 | `n8n-nodes-dashscope` | [`dashscope-plugin`](dashscope-plugin) |
| 56 | `n8n-nodes-sshv2` | [`ssh-plugin`](ssh-plugin) |
| 57 | `n8n-nodes-bitrix` | [`bitrix24-plugin`](bitrix24-plugin) |
| 58 | `n8n-nodes-serpapi` | Already covered by [`serpapi-plugin`](serpapi-plugin) |
| 59 | `n8n-nodes-2kw` | [`2kw-plugin`](2kw-plugin) |
| 60 | `@reduck-ai/n8n-nodes-reduck` | [`reduck-plugin`](reduck-plugin) |
| 61 | `n8n-nodes-docx-to-md` | [`document-converter-plugin`](document-converter-plugin) (merged) |
| 62 | `n8n-nodes-powerbi` | [`power-bi-plugin`](power-bi-plugin) |
| 63 | `@messagebird/n8n-nodes-bird` | [`bird-plugin`](bird-plugin) |
| 64 | `n8n-nodes-puppeteer` | [`puppeteer-plugin`](puppeteer-plugin) |
| 65 | `@workbuddy/n8n-nodes-workbuddy-vnext` | [`workbuddy-plugin`](workbuddy-plugin) |
| 66 | `n8n-nodes-md-to-docs` | [`google-docs-markdown-plugin`](google-docs-markdown-plugin) |
| 67 | `n8n-nodes-claude-cli-bridge` | Not portable: needs a local Claude CLI |
| 68 | `@pixelinfinito/n8n-nodes-chatwoot` | [`chatwoot-plugin`](chatwoot-plugin) (merged) |
| 69 | `n8n-nodes-imap` | [`imap-plugin`](imap-plugin) |
| 70 | `n8n-nodes-linked-api` | [`linked-api-plugin`](linked-api-plugin) |
| 71 | `@warnyin/n8n-nodes-mongo-bulk` | [`mongodb-bulk-plugin`](mongodb-bulk-plugin) |
| 72 | `n8n-nodes-alive5` | [`alive5-plugin`](alive5-plugin) |
| 73 | `n8n-nodes-zhipu` | [`zhipu-plugin`](zhipu-plugin) |
| 74 | `n8n-nodes-whatsable` | [`whatsable-plugin`](whatsable-plugin) |
| 75 | `n8n-nodes-browserless-api` | [`browserless-plugin`](browserless-plugin) |
| 76 | `@tehw0lf/n8n-nodes-toon` | [`toon-plugin`](toon-plugin) |
| 77 | `n8n-nodes-ttsbro` | Not portable: needs a local speech model |
| 78 | `n8n-nodes-dingtalk-card` | [`dingtalk-card-plugin`](dingtalk-card-plugin) |
| 79 | `@wasapi/n8n-nodes-wasapi` | [`wasapi-plugin`](wasapi-plugin) |
| 80 | `n8n-nodes-wts` | [`wts-chat-plugin`](wts-chat-plugin) |
| 81 | `n8n-nodes-pdforge` | [`pdf-noodle-plugin`](pdf-noodle-plugin) |
| 82 | `n8n-nodes-repliz` | [`repliz-plugin`](repliz-plugin) |
| 83 | `@bdzscaler/n8n-nodes-aiguard` | [`zscaler-ai-guard-plugin`](zscaler-ai-guard-plugin) |
| 84 | `@telnyx/n8n-nodes-telnyx-ai` | [`telnyx-ai-plugin`](telnyx-ai-plugin) |
| 85 | `n8n-nodes-kordoc` | [`kordoc-plugin`](kordoc-plugin) |
| 86 | `@websitelabs/n8n-nodes-software-teams` | Not portable: needs a local Claude CLI |
| 87 | `n8n-nodes-zupost` | [`zupost-plugin`](zupost-plugin) |
| 88 | `@fazer-ai/n8n-nodes-chatwoot` | [`chatwoot-plugin`](chatwoot-plugin) (merged) |
| 89 | `n8n-nodes-zapi` | [`z-api-plugin`](z-api-plugin) |
| 90 | `n8n-nodes-openai-langfuse` | Not portable: a chat model for other n8n nodes. Use `langfuse-plugin` with an AI plugin |
| 91 | `n8n-nodes-evolution` | [`evolution-api-plugin`](evolution-api-plugin) (merged) |
| 92 | `n8n-nodes-openpgp` | [`openpgp-plugin`](openpgp-plugin) |
| 93 | `@searchapi/n8n-nodes-searchapi` | [`searchapi-plugin`](searchapi-plugin) |
| 94 | `n8n-nodes-actual` | Not portable: needs a local synced database |
| 95 | `@reportei/n8n-nodes-reportei` | [`reportei-plugin`](reportei-plugin) |
| 96 | `n8n-nodes-tesseractjs` | [`tesseract-ocr-plugin`](tesseract-ocr-plugin) |
| 97 | `@growy/n8n-nodes-tools-chatwoot` | [`chatwoot-plugin`](chatwoot-plugin) (merged) |
| 98 | `n8n-nodes-whatsapp` | Not portable: needs a login session that stays open |
| 99 | `n8n-nodes-autotask` | [`autotask-plugin`](autotask-plugin) |
| 100 | `n8n-nodes-browser-use` | [`browser-use-plugin`](browser-use-plugin) |
