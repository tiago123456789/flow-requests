import type { Knex } from "knex";

type McpConnectorSeed = {
  name: string;
  description: string;
  link: string;
  protocol: "http" | "stdio";
  url: string;
  headers: Record<string, string>;
  envs: Record<string, string>;
  command?: string;
  args?: string[];
};

const CHUNK_SIZE = 2000;

// Runs on every startup: only inserts missing connectors. A connector whose
// `name` already exists is skipped, so changes made in the database are kept.
export async function seed(knex: Knex): Promise<void> {
  const rows = connectors.map((connector) => ({
    name: connector.name,
    description: connector.description,
    link: connector.link,
    protocol: connector.protocol,
    url: connector.url,
    headers: JSON.stringify(connector.headers),
    envs: JSON.stringify(connector.envs),
    command: connector.command ?? null,
    args: JSON.stringify(connector.args ?? []),
  }));

  await knex.transaction(async (trx) => {
    for (let start = 0; start < rows.length; start += CHUNK_SIZE) {
      await trx("mcp_connectors")
        .insert(rows.slice(start, start + CHUNK_SIZE))
        .onConflict("name")
        .ignore();
    }
  });
}

const connectors: McpConnectorSeed[] = [
  {
    "name": "Local MCP (LMCP)",
    "description": "Connects AI assistants to your local apps and accounts, including email, messages, calendars and files.",
    "link": "https://github.com/colibird-ai/local-mcp-releases",
    "protocol": "stdio",
    "url": "https://github.com/colibird-ai/local-mcp-releases",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "local-mcp@latest"
    ]
  },
  {
    "name": "PostEverywhere",
    "description": "Schedules and publishes social media posts through PostEverywhere from AI assistants.",
    "link": "https://github.com/posteverywhere/mcp",
    "protocol": "stdio",
    "url": "https://github.com/posteverywhere/mcp",
    "headers": {},
    "envs": {
      "POSTEVERYWHERE_API_KEY": "<POSTEVERYWHERE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@posteverywhere/mcp"
    ]
  },
  {
    "name": "Spreo MCP",
    "description": "Finds, reads, creates and edits boards on the Spreo collaborative whiteboard and meeting platform.",
    "link": "https://github.com/spreo-app/mcp",
    "protocol": "http",
    "url": "https://mcp.spreo.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "EQIQs",
    "description": "Gives AI clients access to an EQIQs personality and compatibility assessment workspace for coaching, communication and team development.",
    "link": "https://github.com/EQIQs/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/EQIQs/mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@eqiqs/mcp-server"
    ]
  },
  {
    "name": "JobYap",
    "description": "Searches live job postings from company career sites, with salaries, full descriptions and discussion threads. Read-only, no account needed.",
    "link": "https://github.com/jobyap/agent-skills",
    "protocol": "stdio",
    "url": "https://github.com/jobyap/agent-skills",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "jobyap-mcp"
    ]
  },
  {
    "name": "Sitespeak Claude Plugin",
    "description": "Manages SiteSpeak chatbots: reviews analytics, finds weak answers and fixes them in plain English.",
    "link": "https://github.com/sitespeakai/sitespeak-claude-plugin",
    "protocol": "http",
    "url": "https://api.sitespeak.ai/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "CooperBuild",
    "description": "Works with CooperBuild, an operating system for general contractors covering estimates, takeoffs, bids and pay applications.",
    "link": "https://github.com/AdamHicksCooperBuild/cooperbuild-mcp",
    "protocol": "http",
    "url": "https://api.cooperbuild.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Vacation Tracker MCP Server",
    "description": "Manages time off in Vacation Tracker: see who is away, book, change and approve leave, and check balances and holidays.",
    "link": "https://github.com/vacationtracker/mcp-server",
    "protocol": "http",
    "url": "https://mcp.vacationtracker.io",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Orkosi",
    "description": "Runs Orkosi's website services: search, social posts, blog, ads and email, plus building and hosting web apps from plain-language tasks.",
    "link": "https://github.com/Orkosi/orkosi-mcp",
    "protocol": "http",
    "url": "https://orkosi.com/api/v1/public/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "QoreNext Trade Screening MCP",
    "description": "Runs sanctions screening and trade-screening due diligence through QoreNext.",
    "link": "https://github.com/QoreNext/qorenext-tradescreening-mcp",
    "protocol": "http",
    "url": "https://mcp.qorenext.com/tradescreening",
    "headers": {
      "X-API-Key": "<YOUR_MACHINE_ID>"
    },
    "envs": {}
  },
  {
    "name": "QoreNext CRM MCP",
    "description": "Analyzes company hierarchies and verifies business addresses through QoreNext.",
    "link": "https://github.com/QoreNext/qorenext-crm-mcp",
    "protocol": "http",
    "url": "https://mcp.qorenext.com/crm",
    "headers": {
      "X-API-Key": "<YOUR_MACHINE_ID>"
    },
    "envs": {}
  },
  {
    "name": "RestockAlerts (Hermès Bag Restock Tracker)",
    "description": "Browses supported Hermès styles, shows product details and restock history, and manages your RestockAlerts alerts.",
    "link": "https://github.com/restockalerts/restockalerts-mcp",
    "protocol": "http",
    "url": "https://mcp.restockalerts.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "PayPerFax",
    "description": "Prepares faxes from an AI assistant; you preview, pay per fax and send from the browser, with no account or API key.",
    "link": "https://github.com/payperfax/fax-mcp",
    "protocol": "http",
    "url": "https://fax.payperfax.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Nilyo",
    "description": "Connects your LinkedIn, WhatsApp, Instagram, Telegram, email and calendar accounts so an AI agent can search, read and act on them.",
    "link": "https://mcp.so/servers/nilyo",
    "protocol": "http",
    "url": "https://nilyo.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Atono",
    "description": "Lets AI coding agents read and update an Atono workspace: stories, bugs, epics, acceptance criteria, timeboxes and glossary.",
    "link": "https://mcp.so/servers/atono-d236de",
    "protocol": "http",
    "url": "https://mcp.atono.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "calendar0",
    "description": "Connects Google Calendar, Outlook and iCloud to read schedules, find free time and manage events, with tasks, meeting notes and booking links.",
    "link": "https://mcp.so/servers/calendar0",
    "protocol": "http",
    "url": "https://www.calendar0.app/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "SuiteDash (Official)",
    "description": "Finds, creates and updates records in your SuiteDash business portal with your own permissions.",
    "link": "https://github.com/suitedash/suitedash-mcp",
    "protocol": "http",
    "url": "https://app.suitedash.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "SocialPost.ai",
    "description": "Creates branded social posts in a SocialPost.ai workspace, then schedules and publishes them.",
    "link": "https://github.com/SocialPostAI/socialpost-mcp",
    "protocol": "http",
    "url": "https://app.socialpost.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Kapa",
    "description": "Sets up and searches knowledge sources and reads analytics in a Kapa project.",
    "link": "https://github.com/kapa-ai/kapa-plugin",
    "protocol": "http",
    "url": "https://mcp.kapa.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "RADAAR",
    "description": "Manages social media through the RADAAR platform using natural language.",
    "link": "https://github.com/radaario/radaar-agent-plugin",
    "protocol": "http",
    "url": "https://mcp.radaar.io",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "twocents",
    "description": "Sends HTML pages to real people for visual review and reads back their pinned notes.",
    "link": "https://github.com/twocents-page/twocents-mcp",
    "protocol": "http",
    "url": "https://twocents.page/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Time",
    "description": "Returns the current time and converts between time zones using IANA time zone names.",
    "link": "https://github.com/modelcontextprotocol/servers/tree/main/src/time",
    "protocol": "stdio",
    "url": "https://github.com/modelcontextprotocol/servers/tree/main/src/time",
    "headers": {},
    "envs": {
      "LOCAL_TIMEZONE": ""
    },
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "-e",
      "LOCAL_TIMEZONE",
      "mcp/time"
    ]
  },
  {
    "name": "Desktop Commander MCP",
    "description": "Runs terminal commands and processes, edits code and text files, and automates tasks on your computer.",
    "link": "https://github.com/wonderwhy-er/ClaudeDesktopCommander",
    "protocol": "stdio",
    "url": "https://github.com/wonderwhy-er/ClaudeDesktopCommander",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@wonderwhy-er/desktop-commander@latest"
    ]
  },
  {
    "name": "Desktop Commander",
    "description": "Runs terminal commands and processes, edits code and text files, and automates tasks on your computer.",
    "link": "https://github.com/wonderwhy-er/claudecomputercommander",
    "protocol": "stdio",
    "url": "https://github.com/wonderwhy-er/claudecomputercommander",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@wonderwhy-er/desktop-commander@latest"
    ]
  },
  {
    "name": "AppleScript MCP Server",
    "description": "Runs AppleScript code to interact with a Mac, with minimal setup.",
    "link": "https://github.com/peakmojo/applescript-mcp",
    "protocol": "stdio",
    "url": "https://github.com/peakmojo/applescript-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@peakmojo/applescript-mcp"
    ]
  },
  {
    "name": "Todoist MCP Server",
    "description": "Manages Todoist tasks in natural language.",
    "link": "https://github.com/abhiz123/todoist-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/abhiz123/todoist-mcp-server",
    "headers": {},
    "envs": {
      "TODOIST_API_TOKEN": "<TODOIST_API_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@abhiz123/todoist-mcp-server"
    ]
  },
  {
    "name": "Computer Control MCP",
    "description": "Controls the computer's mouse and keyboard and reads the screen with OCR.",
    "link": "https://github.com/AB498/computer-control-mcp",
    "protocol": "stdio",
    "url": "https://github.com/AB498/computer-control-mcp",
    "headers": {},
    "envs": {
      "COMPUTER_CONTROL_MCP_SCREENSHOT_DIR": "C:\\Users\\YourName\\Pictures\\Screenshots"
    },
    "command": "uvx",
    "args": [
      "computer-control-mcp@latest"
    ]
  },
  {
    "name": "BibiGPT AI video & audio summarizer",
    "description": "Summarizes YouTube, Bilibili, podcasts and local audio or video, with timestamps, transcripts, mind maps and note export.",
    "link": "https://github.com/JimmyLv/bibigpt-skill",
    "protocol": "http",
    "url": "https://bibigpt.co/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Openfate Bazi Mcp",
    "description": "Calculates and explains BaZi, Zi Wei Dou Shu and Western astrology charts locally, with no API key.",
    "link": "https://github.com/openfate-ai/bazi-mcp",
    "protocol": "stdio",
    "url": "https://github.com/openfate-ai/bazi-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@openfate/bazi-mcp"
    ]
  },
  {
    "name": "TickTick MCP Server",
    "description": "Creates, reads, updates and deletes TickTick tasks and projects.",
    "link": "https://github.com/alexarevalo9/ticktick-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/alexarevalo9/ticktick-mcp-server",
    "headers": {},
    "envs": {
      "TICKTICK_CLIENT_ID": "<YOUR_CLIENT_ID>",
      "TICKTICK_CLIENT_SECRET": "<TICKTICK_CLIENT_SECRET>",
      "TICKTICK_ACCESS_TOKEN": "<TICKTICK_ACCESS_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@alexarevalo.ai/mcp-server-ticktick"
    ]
  },
  {
    "name": "Time MCP Server",
    "description": "Gives LLMs time awareness: current time, relative time and timestamps.",
    "link": "https://github.com/yokingma/time-mcp",
    "protocol": "stdio",
    "url": "https://github.com/yokingma/time-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "time-mcp"
    ]
  },
  {
    "name": "Google Calendar MCP Server",
    "description": "Views, creates, updates and deletes Google Calendar events from Claude Desktop.",
    "link": "https://github.com/takumi0706/google-calendar-mcp",
    "protocol": "stdio",
    "url": "https://github.com/takumi0706/google-calendar-mcp",
    "headers": {},
    "envs": {
      "GOOGLE_CLIENT_ID": "your_client_id",
      "GOOGLE_CLIENT_SECRET": "<GOOGLE_CLIENT_SECRET>",
      "GOOGLE_REDIRECT_URI": "http://localhost:4153/oauth2callback"
    },
    "command": "npx",
    "args": [
      "-y",
      "@takumi0706/google-calendar-mcp"
    ]
  },
  {
    "name": "Outlook Calendar MCP Tool",
    "description": "Accesses and manages a local Microsoft Outlook calendar on Windows.",
    "link": "https://github.com/merajmehrabi/outlook_calendar_mcp",
    "protocol": "stdio",
    "url": "https://github.com/merajmehrabi/outlook_calendar_mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "outlook-calendar-mcp"
    ]
  },
  {
    "name": "Scrivener",
    "description": "Connects Scrivener manuscripts to AI assistants, with document management, writing analysis, semantic search and character and plot tracking.",
    "link": "https://github.com/writerslogic/scrivener-mcp",
    "protocol": "stdio",
    "url": "https://github.com/writerslogic/scrivener-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "scrivener-mcp"
    ]
  },
  {
    "name": "Desktop Automation",
    "description": "Controls the mouse and keyboard and takes desktop screenshots using RobotJS.",
    "link": "https://github.com/tanob/mcp-desktop-automation",
    "protocol": "stdio",
    "url": "https://github.com/tanob/mcp-desktop-automation",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "mcp-desktop-automation"
    ]
  },
  {
    "name": "Google Calendar MCP Server (Python)",
    "description": "Reads, searches and edits Google Calendar through 23 tools with structured output.",
    "link": "https://github.com/deciduus/calendar-mcp",
    "protocol": "stdio",
    "url": "https://github.com/deciduus/calendar-mcp",
    "headers": {},
    "envs": {
      "GOOGLE_CLIENT_ID": "...",
      "GOOGLE_CLIENT_SECRET": "<GOOGLE_CLIENT_SECRET>",
      "TOKEN_FILE_PATH": "/absolute/path/to/.gcp-saved-tokens.json"
    },
    "command": "uvx",
    "args": [
      "calendar-mcp-server"
    ]
  },
  {
    "name": "Todoist MCP Server Extended",
    "description": "Extended Todoist integration for managing tasks in natural language through MCP tools.",
    "link": "https://github.com/Chrusic/todoist-mcp-server-extended",
    "protocol": "stdio",
    "url": "https://github.com/Chrusic/todoist-mcp-server-extended",
    "headers": {},
    "envs": {
      "TODOIST_API_TOKEN": "<TODOIST_API_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@chrusic/todoist-mcp-server-extended"
    ]
  },
  {
    "name": "Swiss Groceries MCP",
    "description": "Searches Swiss grocery products, compares prices across retailers, shows weekly promotions and plans shopping trips.",
    "link": "https://github.com/nicktcode/swissgroceries-mcp",
    "protocol": "stdio",
    "url": "https://github.com/nicktcode/swissgroceries-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@nicktcode/swissgroceries-mcp"
    ]
  },
  {
    "name": "Orchestro - Trello for Claude Code",
    "description": "Orchestrates AI-assisted development from product idea to production code, with Trello-style task tracking for Claude Code.",
    "link": "https://github.com/khaoss85/mcp-orchestro",
    "protocol": "stdio",
    "url": "https://github.com/khaoss85/mcp-orchestro",
    "headers": {},
    "envs": {
      "DATABASE_URL": "your-supabase-connection-string"
    },
    "command": "npx",
    "args": [
      "-y",
      "@khaoss85/orchestro@latest"
    ]
  },
  {
    "name": "Parallel Task Mcp",
    "description": "Runs deep research and enriches small datasets using Parallel's hosted service.",
    "link": "https://github.com/parallel-web/task-mcp",
    "protocol": "http",
    "url": "https://task-mcp.parallel.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "caltrain-mcp",
    "description": "Shows when the next Caltrain leaves, based on the official timetable.",
    "link": "https://github.com/davidyen1124/caltrain-mcp",
    "protocol": "http",
    "url": "https://caltrain-mcp-rho.vercel.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Todoist MCP Server (Python)",
    "description": "Manages Todoist tasks, written in Python with the Todoist API.",
    "link": "https://github.com/mikemc/todoist-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/mikemc/todoist-mcp-server",
    "headers": {},
    "envs": {
      "TODOIST_API_TOKEN": "<TODOIST_API_TOKEN>"
    },
    "command": "uvx",
    "args": [
      "--from",
      "git+https://github.com/mikemc/todoist-mcp-server",
      "todoist-mcp"
    ]
  },
  {
    "name": "Wacrew",
    "description": "Drafts WhatsApp replies in your own voice, prioritizes chats by waiting time and sends messages after your approval.",
    "link": "https://github.com/sumioshi/wacrew",
    "protocol": "stdio",
    "url": "https://github.com/sumioshi/wacrew",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "wacrew-mcp"
    ]
  },
  {
    "name": "Rezi Resume MCP",
    "description": "Reads and updates resumes and cover letters in Rezi and tailors them to a job.",
    "link": "https://github.com/rezi-io/rezi-mcp",
    "protocol": "http",
    "url": "https://api.rezi.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "MCP Nextcloud Calendar",
    "description": "Connects to Nextcloud Calendar, with ADHD-friendly organization features.",
    "link": "https://github.com/Cheffromspace/mcp-nextcloud-calendar",
    "protocol": "stdio",
    "url": "https://github.com/Cheffromspace/mcp-nextcloud-calendar",
    "headers": {},
    "envs": {
      "NEXTCLOUD_BASE_URL": "https://your-nextcloud-server.com",
      "NEXTCLOUD_USERNAME": "your-username",
      "NEXTCLOUD_APP_TOKEN": "<NEXTCLOUD_APP_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "mcp-nextcloud-calendar"
    ]
  },
  {
    "name": "Mac Use",
    "description": "Automates macOS: click, type, take screenshots and inspect any application.",
    "link": "https://github.com/antbotlab/mac-use-mcp",
    "protocol": "stdio",
    "url": "https://github.com/antbotlab/mac-use-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "mac-use-mcp"
    ]
  },
  {
    "name": "Agentic Task System (ATS)",
    "description": "Keeps AI agent context in task systems you already use, such as TickTick, Obsidian, Notion, GitHub and Airtable.",
    "link": "https://github.com/renezander030/agentic-task-system",
    "protocol": "stdio",
    "url": "https://github.com/renezander030/agentic-task-system",
    "headers": {},
    "envs": {
      "ATS_ADAPTER": "<ATS_ADAPTER>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@reneza/ats-mcp"
    ]
  },
  {
    "name": "Motion MCP Server",
    "description": "Manages tasks and projects in Motion through its API.",
    "link": "https://github.com/christopher-czaban/motion-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/christopher-czaban/motion-mcp-server",
    "headers": {},
    "envs": {
      "MOTION_API_KEY": "<MOTION_API_KEY>"
    },
    "command": "npx",
    "args": [
      "tsx",
      "/path/to/your/motion_mcp_server/main.ts"
    ]
  },
  {
    "name": "Oswright",
    "description": "Drives real desktop applications for AI agents without needing a screenshot at every step.",
    "link": "https://github.com/Ask-812/oswright",
    "protocol": "stdio",
    "url": "https://github.com/Ask-812/oswright",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "oswright"
    ]
  },
  {
    "name": "GetMattered: Job Search MCP",
    "description": "Finds matching jobs, tailors your resume and cover letter, and submits applications on employers' hiring systems.",
    "link": "https://github.com/getmattered/getmattered-mcp",
    "protocol": "http",
    "url": "https://mcp.getmattered.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Fundzwatch",
    "description": "Provides verified event intelligence on companies from Fundz.",
    "link": "https://github.com/Fund-z/fundzwatch-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Fund-z/fundzwatch-mcp",
    "headers": {},
    "envs": {
      "FUNDZWATCH_API_KEY": "<FUNDZWATCH_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@fundzwatch/mcp-server"
    ]
  },
  {
    "name": "Pickle",
    "description": "Free, locally run AI operations manager that reads across ClickUp, Slack and Teams and flags what your team missed.",
    "link": "https://github.com/adityaarsharma/pickle",
    "protocol": "stdio",
    "url": "https://github.com/adityaarsharma/pickle",
    "headers": {},
    "envs": {
      "CLICKUP_API_KEY": "<CLICKUP_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "pickle-mcp"
    ]
  },
  {
    "name": "MCP Google Calendar Server",
    "description": "Creates and manages Google Calendar events.",
    "link": "https://github.com/tobedoit/gcalendar-mcp",
    "protocol": "stdio",
    "url": "https://github.com/tobedoit/gcalendar-mcp",
    "headers": {},
    "envs": {
      "GOOGLE_CLIENT_ID": "your_google_client_id",
      "GOOGLE_CLIENT_SECRET": "<GOOGLE_CLIENT_SECRET>",
      "GOOGLE_REFRESH_TOKEN": "<GOOGLE_REFRESH_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@tobedoit/google-calendar-mcp"
    ]
  },
  {
    "name": "Calendar App MCP",
    "description": "Provides access to macOS Calendar events and reminders.",
    "link": "https://github.com/rygwdn/calendar-app-mcp",
    "protocol": "stdio",
    "url": "https://github.com/rygwdn/calendar-app-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "calendar-app-mcp"
    ]
  },
  {
    "name": "MCP Calendar",
    "description": "Creates, edits and checks Google Calendar events from Claude Desktop, written in Python.",
    "link": "https://github.com/tobedoit/gcalendar-mcp-python",
    "protocol": "stdio",
    "url": "https://github.com/tobedoit/gcalendar-mcp-python",
    "headers": {},
    "envs": {
      "GOOGLE_CLIENT_ID": "your_client_id",
      "GOOGLE_CLIENT_SECRET": "<GOOGLE_CLIENT_SECRET>",
      "GOOGLE_REFRESH_TOKEN": "<GOOGLE_REFRESH_TOKEN>"
    },
    "command": "uvx",
    "args": [
      "mcp-calendar-python"
    ]
  },
  {
    "name": "Ordnance Survey - MCP Server",
    "description": "Provides UK geospatial data from Ordnance Survey's Data Hub APIs.",
    "link": "https://github.com/CHRISCARLON/os-mcp",
    "protocol": "stdio",
    "url": "https://github.com/CHRISCARLON/os-mcp",
    "headers": {},
    "envs": {
      "OS_API_KEY": "<OS_API_KEY>",
      "STDIO_KEY": "<STDIO_KEY>"
    },
    "command": "docker",
    "args": [
      "run",
      "--rm",
      "-i",
      "-e",
      "OS_API_KEY=<OS_API_KEY>",
      "-e",
      "STDIO_KEY=<STDIO_KEY>",
      "os-mcp-server"
    ]
  },
  {
    "name": "Horus Flow Intelligence",
    "description": "Provides institutional order-flow and market intelligence for AI trading agents.",
    "link": "https://github.com/horustechltd/horus-flow-mcp",
    "protocol": "http",
    "url": "https://flow.horustek.pro/mcp",
    "headers": {
      "X-RapidAPI-Key": "<YOUR_RAPIDAPI_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Abscissa",
    "description": "Manages Linear issues, projects, cycles, comments and teams through 42 tools.",
    "link": "https://github.com/KazKozDev/abscissa",
    "protocol": "stdio",
    "url": "https://github.com/KazKozDev/abscissa",
    "headers": {},
    "envs": {
      "LINEAR_API_KEY": "<LINEAR_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "abscissa"
    ]
  },
  {
    "name": "Echopai",
    "description": "Provides 53 real-time equity research tools for China A-shares and selected Hong Kong stocks.",
    "link": "https://github.com/echopai/echopai-mcp",
    "protocol": "stdio",
    "url": "https://github.com/echopai/echopai-mcp",
    "headers": {},
    "envs": {
      "ECHOPAI_API_KEY": "<ECHOPAI_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@echopai/mcp"
    ]
  },
  {
    "name": "GDELT Global Events",
    "description": "Searches the GDELT global news event database for topics, tone trends, key actors and narrative comparisons.",
    "link": "https://github.com/guptaprakhariitr/gdelt-events-mcp",
    "protocol": "stdio",
    "url": "https://github.com/guptaprakhariitr/gdelt-events-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@insnapsprakhar/gdelt-events-mcp"
    ]
  },
  {
    "name": "Harvest Time Tracking MCP Server",
    "description": "Interacts with a Harvest time-tracking account.",
    "link": "https://github.com/mayank2424/mcp-server-harvest",
    "protocol": "stdio",
    "url": "https://github.com/mayank2424/mcp-server-harvest",
    "headers": {},
    "envs": {
      "HARVEST_ACCOUNT_ID": "<Harvest Account ID>",
      "HARVEST_ACCESS_TOKEN": "<HARVEST_ACCESS_TOKEN>",
      "HARVEST_BASE_URL": "<Harvest Base URL>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@mayankg0324/mcp-server-harvest"
    ]
  },
  {
    "name": "Clockify Time Tracking",
    "description": "Queries Clockify workspaces, projects and time entries, creates reports, logs hours and manages clients and invoices.",
    "link": "https://github.com/tracegazer/clockify-mcp",
    "protocol": "stdio",
    "url": "https://github.com/tracegazer/clockify-mcp",
    "headers": {},
    "envs": {
      "CLOCKIFY_API_KEY": "<CLOCKIFY_API_KEY>",
      "CLOCKIFY_ACCESS_MODE": "full"
    },
    "command": "uvx",
    "args": [
      "clockify-mcp"
    ]
  },
  {
    "name": "@dandeliongold/mcp-time",
    "description": "Returns the current time in ISO-style format using JavaScript.",
    "link": "https://github.com/dandeliongold/mcp-time",
    "protocol": "stdio",
    "url": "https://github.com/dandeliongold/mcp-time",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@dandeliongold/mcp-time"
    ]
  },
  {
    "name": "FO Founders Os",
    "description": "Gives startup founders a shared business context covering CRM, projects, tasks, finances, memory and playbooks.",
    "link": "https://github.com/OurThinkTank/founders-os",
    "protocol": "stdio",
    "url": "https://github.com/OurThinkTank/founders-os",
    "headers": {},
    "envs": {
      "SUPABASE_URL": "https://your-project.supabase.co",
      "SUPABASE_SECRET_KEY": "<SUPABASE_SECRET_KEY>",
      "FOUNDERS_OS_COMPANY_ID": "your-company",
      "FOUNDERS_OS_USER_ID": "your-name",
      "FOUNDERS_OS_TIMEZONE": "America/Los_Angeles",
      "EMBEDDING_PROVIDER": "openai",
      "EMBEDDING_MODEL": "text-embedding-3-small",
      "EMBEDDING_DIM": "1536",
      "OPENAI_API_KEY": "<OPENAI_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@ourthinktank/founders-os@latest"
    ]
  },
  {
    "name": "Tweetsmash",
    "description": "Searches X (Twitter) bookmarks semantically, counts them and manages labels.",
    "link": "https://github.com/RamyaChinnadurai/tweetsmash-mcp",
    "protocol": "stdio",
    "url": "https://github.com/RamyaChinnadurai/tweetsmash-mcp",
    "headers": {},
    "envs": {
      "TWEETSMASH_TOKEN": "<TWEETSMASH_TOKEN>"
    },
    "command": "npx",
    "args": [
      "@tweetsmash/mcp"
    ]
  },
  {
    "name": "Event Resolver X402",
    "description": "Checks whether prediction market events have occurred, with confidence scores. Paid per call through x402.",
    "link": "https://github.com/Br0ski777/event-resolver-x402",
    "protocol": "http",
    "url": "https://event-resolver.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Go Computer Use Mcp Server",
    "description": "Automates the computer's mouse and keyboard, written in Go with the robotgo library.",
    "link": "https://github.com/hightemp/go_computer_use_mcp_server",
    "protocol": "stdio",
    "url": "https://github.com/hightemp/go_computer_use_mcp_server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "go-computer-use-mcp-server",
      "-t",
      "stdio"
    ]
  },
  {
    "name": "MCP-Todoist Integration",
    "description": "Lets language models work with Todoist tasks and projects.",
    "link": "https://github.com/stevengonsalvez/mcp-todoist",
    "protocol": "stdio",
    "url": "https://github.com/stevengonsalvez/mcp-todoist",
    "headers": {},
    "envs": {
      "TODOIST_API_TOKEN": "<TODOIST_API_TOKEN>"
    },
    "command": "uvx",
    "args": [
      "mcp-todoist"
    ]
  },
  {
    "name": "Nynch",
    "description": "Connects to Nynch, an AI CRM for consultants.",
    "link": "https://github.com/peterod99/nynch-mcp-server",
    "protocol": "http",
    "url": "https://app.nynch.com/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "SoloWay - Bus Tickets for Ukraine & Europe",
    "description": "Searches live intercity bus trips across Ukraine and Europe. Read-only, no API key.",
    "link": "https://github.com/kerol1/soloway-mcp",
    "protocol": "http",
    "url": "https://mcp.soloway.com.ua/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "NewsMCP",
    "description": "Provides real-time news events grouped by AI from hundreds of sources and classified by topic, region and importance.",
    "link": "https://github.com/pranciskus/newsmcp",
    "protocol": "stdio",
    "url": "https://github.com/pranciskus/newsmcp",
    "headers": {},
    "envs": {
      "NEWS_API_BASE_URL": "https://your-api.example.com/v1"
    },
    "command": "npx",
    "args": [
      "-y",
      "@newsmcp/server"
    ]
  },
  {
    "name": "Monarch MCP",
    "description": "Connects Claude Desktop to the Monarch Money personal finance platform.",
    "link": "https://github.com/vargahis/monarch-mcp",
    "protocol": "stdio",
    "url": "https://github.com/vargahis/monarch-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "monarch-mcp"
    ]
  },
  {
    "name": "Telugu Panchangam",
    "description": "Provides Telugu Panchangam calendar data, with subscribable feeds for 23 cities.",
    "link": "https://github.com/socraticsurge/telugu-calendar-utilities",
    "protocol": "stdio",
    "url": "https://github.com/socraticsurge/telugu-calendar-utilities",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mcp-server-panchangam"
    ]
  },
  {
    "name": "mcp-base-automation",
    "description": "Automation tools for the Base L2 blockchain, including wallet queries and mining status.",
    "link": "https://github.com/manteclaw/mcp-base-automation",
    "protocol": "http",
    "url": "https://manteclaw-mcp-lite.fly.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Lunar Calendar Service",
    "description": "Chinese almanac service: lunar and Gregorian conversion, solar terms, public holidays, daily taboos and BaZi data.",
    "link": "https://github.com/wouhao/lunar-calendar-service",
    "protocol": "http",
    "url": "https://cheerful-trust-production-065e.up.railway.app/sse",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Currency And Oil",
    "description": "Provides real-time currency exchange rates and oil prices, with calculation functions.",
    "link": "https://github.com/xiaobenyang-com/1777316659852291",
    "protocol": "http",
    "url": "https://mcp.xiaobenyang.com/1777316659852291/sse",
    "headers": {
      "XBY-APIKEY": "<YOUR_XBY_APIKEY>"
    },
    "envs": {}
  },
  {
    "name": "MCP Time Server on Cloudflare (Without Auth)",
    "description": "Returns the current time across time zones and converts between them.",
    "link": "https://github.com/SzeMeng76/mcp-time-server",
    "protocol": "stdio",
    "url": "https://github.com/SzeMeng76/mcp-time-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "mcp-time-server"
    ]
  },
  {
    "name": "RTCF",
    "description": "Rewrites rough requests into structured prompts with a role, task, context and format.",
    "link": "https://github.com/hengkp/rtcf-mcp",
    "protocol": "http",
    "url": "https://rtcf.happlen.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "OnceHub MCP Server",
    "description": "Lets AI agents work directly with the OnceHub scheduling API.",
    "link": "https://github.com/scheduleonce/mcp-server",
    "protocol": "http",
    "url": "https://mcp.oncehub.com/sse",
    "headers": {
      "authorization": "Bearer <YOUR_ONCEHUB_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Todoist Mcp Server",
    "description": "Manages Todoist projects, sections, tasks and labels.",
    "link": "https://github.com/koki-develop/todoist-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/koki-develop/todoist-mcp-server",
    "headers": {},
    "envs": {
      "TODOIST_API_TOKEN": "<TODOIST_API_TOKEN>"
    },
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "-e",
      "TODOIST_API_TOKEN=<TODOIST_API_TOKEN>",
      "ghcr.io/koki-develop/todoist-mcp-server:latest"
    ]
  },
  {
    "name": "Realhands",
    "description": "Lets Claude operate your real computer by moving the mouse, clicking, typing and reading the screen.",
    "link": "https://github.com/kanishka089/computer-use-mcp",
    "protocol": "stdio",
    "url": "https://github.com/kanishka089/computer-use-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "realhands@latest"
    ]
  },
  {
    "name": "Faim Time Series Forecasting",
    "description": "Provides time series forecasting through the FAIM SDK.",
    "link": "https://github.com/S-FM/faim-mcp",
    "protocol": "stdio",
    "url": "https://github.com/S-FM/faim-mcp",
    "headers": {},
    "envs": {
      "FAIM_API_KEY": "<FAIM_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@faim-group/mcp"
    ]
  },
  {
    "name": "Mcp_time_workdays_node",
    "description": "Returns the current time and official Chinese workdays, holidays and make-up workdays.",
    "link": "https://github.com/tanranv5/mcp_time_workdays_node",
    "protocol": "stdio",
    "url": "https://github.com/tanranv5/mcp_time_workdays_node",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "mcp-time-workdays-node"
    ]
  },
  {
    "name": "MCP 时间服务器",
    "description": "Returns the current time across time zones and converts between them.",
    "link": "https://github.com/SzeMeng76/mcp-time-server",
    "protocol": "stdio",
    "url": "https://github.com/SzeMeng76/mcp-time-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "mcp-time-server"
    ]
  },
  {
    "name": "AgentCron",
    "description": "Schedules reminders, delayed callbacks and recurring jobs for AI agents through a hosted server.",
    "link": "https://github.com/Noriget/agentcron",
    "protocol": "http",
    "url": "https://cron.mgm-llc.org/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "QuickBooks Desktop MCP Server",
    "description": "Works with QuickBooks Desktop data in natural language through the Conductor API.",
    "link": "https://github.com/alfork/qbconductor-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/alfork/qbconductor-mcp-server",
    "headers": {},
    "envs": {
      "CONDUCTOR_SECRET_KEY": "<CONDUCTOR_SECRET_KEY>",
      "CONDUCTOR_API_KEY": "<CONDUCTOR_API_KEY>",
      "CONDUCTOR_END_USER_ID": "end_usr_your_default_user"
    },
    "command": "npx",
    "args": [
      "-y",
      "@alfork/qbconductor-mcp-server@latest"
    ]
  },
  {
    "name": "Sanka",
    "description": "Manages Sanka tickets, records, approvals, workflows and app migrations.",
    "link": "https://github.com/sankaHQ/sanka-mcp",
    "protocol": "http",
    "url": "https://mcp.sanka.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "mosaic for drug target intelligence",
    "description": "Provides preclinical drug target intelligence and states how complete its data coverage is.",
    "link": "https://github.com/sourabhnk/mosaic-mcp",
    "protocol": "stdio",
    "url": "https://github.com/sourabhnk/mosaic-mcp",
    "headers": {},
    "envs": {
      "MOSAIC_API_KEY": "<MOSAIC_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "mosaic-mcp"
    ]
  },
  {
    "name": "Keynote Mcp",
    "description": "Creates, edits and exports Apple Keynote presentations through AppleScript.",
    "link": "https://github.com/ByAxe/keynote-mcp",
    "protocol": "stdio",
    "url": "https://github.com/ByAxe/keynote-mcp",
    "headers": {},
    "envs": {
      "UNSPLASH_KEY": "<UNSPLASH_KEY>"
    },
    "command": "uvx",
    "args": [
      "keynote-mcp"
    ]
  },
  {
    "name": "Perspective AI",
    "description": "Designs and runs AI-moderated customer interviews in Perspective AI and reads the findings.",
    "link": "https://github.com/Perspective-AI/mcp",
    "protocol": "http",
    "url": "https://getperspective.ai/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "Todo MD MCP",
    "description": "Manages a todo list stored in a simple markdown file.",
    "link": "https://github.com/danjdewhurst/todo-md-mcp",
    "protocol": "stdio",
    "url": "https://github.com/danjdewhurst/todo-md-mcp",
    "headers": {},
    "envs": {
      "TODO_FILE_PATH": "/Users/yourname/Documents/todo.md"
    },
    "command": "npx",
    "args": [
      "@danjdewhurst/todo-md-mcp"
    ]
  },
  {
    "name": "reminds MCP",
    "description": "Connects AI assistants to reminds, an AI card-note app for recording, linking and reviewing notes.",
    "link": "https://github.com/reminds-ai/reminds-mcp",
    "protocol": "stdio",
    "url": "https://github.com/reminds-ai/reminds-mcp",
    "headers": {},
    "envs": {
      "API_KEY": "<API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "reminds-mcp"
    ]
  },
  {
    "name": "Todo MCP Server",
    "description": "Minimal todo application for testing and demonstrating MCP interactions.",
    "link": "https://github.com/idsulik/todo-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/idsulik/todo-mcp-server",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "idsulik/todo-mcp-server"
    ]
  },
  {
    "name": "Mcp Microsoft Todo",
    "description": "Manages Microsoft To Do from Claude or any MCP client.",
    "link": "https://github.com/MAG-Cie/mcp-microsoft-todo",
    "protocol": "stdio",
    "url": "https://github.com/MAG-Cie/mcp-microsoft-todo",
    "headers": {},
    "envs": {
      "MS_TENANT": "consumers"
    },
    "command": "npx",
    "args": [
      "-y",
      "@mag-cie/mcp-microsoft-todo"
    ]
  },
  {
    "name": "Todoist Mcp",
    "description": "Provides advanced Todoist task and project management.",
    "link": "https://github.com/stevengonsalvez/todoist-mcp",
    "protocol": "stdio",
    "url": "https://github.com/stevengonsalvez/todoist-mcp",
    "headers": {},
    "envs": {
      "TODOIST_API_TOKEN": "<TODOIST_API_TOKEN>"
    },
    "command": "npx",
    "args": [
      "todoist-mcp"
    ]
  },
  {
    "name": "ClassQuill",
    "description": "Gives AI tools read access to ClassQuill tutoring-business data such as sessions, students, invoices and payments.",
    "link": "https://github.com/EquateItAu/classquill-mcp",
    "protocol": "stdio",
    "url": "https://github.com/EquateItAu/classquill-mcp",
    "headers": {},
    "envs": {
      "EQUATEIT_API_KEY": "<EQUATEIT_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "equateit-mcp"
    ]
  },
  {
    "name": "Belgian Train Schedule",
    "description": "Searches Belgian railway stations, live departures and arrivals, connections and train details through iRail. Unofficial project.",
    "link": "https://github.com/hansf/irail-mcp",
    "protocol": "stdio",
    "url": "https://github.com/hansf/irail-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "irail-mcp"
    ]
  },
  {
    "name": "dsh-novel-writer",
    "description": "Local writing toolkit for Chinese-language novelists: gathers material, checks drafts, guides revisions and reviews structure across chapters.",
    "link": "https://github.com/siweina/dsh-novel-writer",
    "protocol": "stdio",
    "url": "https://github.com/siweina/dsh-novel-writer",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "-p",
      "dsh-novel-writer",
      "dsh-novel-writer-mcp",
      "--root",
      "/你的小说库路径"
    ]
  },
  {
    "name": "Todo",
    "description": "Autonomous task management system that supports stdio and HTTP.",
    "link": "https://github.com/stilllovee/todo-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/stilllovee/todo-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "github:stilllovee/todo-mcp-server"
    ]
  },
  {
    "name": "Reminder",
    "description": "Schedules reminders and delivers them through Slack or Telegram, even when the server is not running.",
    "link": "https://github.com/arifszn/reminder-mcp",
    "protocol": "stdio",
    "url": "https://github.com/arifszn/reminder-mcp",
    "headers": {},
    "envs": {
      "CRON_JOB_API_KEY": "<CRON_JOB_API_KEY>",
      "NOTIFICATION_PLATFORM": "slack",
      "SLACK_WEBHOOK_URL": "https://hooks.slack.com/services/xxxxxxx",
      "TELEGRAM_BOT_TOKEN": "<TELEGRAM_BOT_TOKEN>",
      "TELEGRAM_CHAT_ID": ""
    },
    "command": "npx",
    "args": [
      "-y",
      "reminder-mcp"
    ]
  },
  {
    "name": "Task Notification",
    "description": "Sends a notification with a configurable sound when a task finishes.",
    "link": "https://github.com/CreateSun/task-notification-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/CreateSun/task-notification-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "task-notification-mcp-server"
    ]
  },
  {
    "name": "Sooshie",
    "description": "Schedules social media posts, generates AI captions and manages accounts through Sooshie.",
    "link": "https://github.com/imjeremyadams/sooshemcp",
    "protocol": "stdio",
    "url": "https://github.com/imjeremyadams/sooshemcp",
    "headers": {},
    "envs": {
      "SOOSHIE_API_KEY": "<SOOSHIE_API_KEY>",
      "SOOSHIE_URL": "https://sooshie.app"
    },
    "command": "npx",
    "args": [
      "-y",
      "@sooshie/mcp-server"
    ]
  },
  {
    "name": "Prediction Markets X402",
    "description": "Provides real-time odds from the Polymarket and Kalshi prediction markets. Paid per call through x402.",
    "link": "https://github.com/Br0ski777/prediction-markets-x402",
    "protocol": "http",
    "url": "https://prediction-markets.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Konbu",
    "description": "Self-hostable planner that keeps memos, todos, schedules and tables together.",
    "link": "https://github.com/krtw00/konbu",
    "protocol": "stdio",
    "url": "https://github.com/krtw00/konbu",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "--rm",
      "-i",
      "-v",
      "konbu-data:/data",
      "ghcr.io/krtw00/konbu-mcp:latest"
    ]
  },
  {
    "name": "MCP Time Server - Streamable HTTP",
    "description": "Provides time-related tools over stdio or Streamable HTTP.",
    "link": "https://github.com/Cam10001110101/mcp-server-http-time",
    "protocol": "stdio",
    "url": "https://github.com/Cam10001110101/mcp-server-http-time",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@cbuk100011/mcp-time"
    ]
  },
  {
    "name": "calendar-mcp-server",
    "description": "Retrieves event lists from Google Calendar.",
    "link": "https://github.com/menma-at-here/calendar-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/menma-at-here/calendar-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "ts-node",
      "--project",
      "/<path to>/mcp-calendar-server/tsconfig.json",
      "/<path to>/mcp-calendar-server/src/index.ts"
    ]
  },
  {
    "name": "OilPriceAPI",
    "description": "Provides timestamped oil, gas, LNG, carbon and fuel price data, with a limited demo that needs no API key.",
    "link": "https://github.com/OilpriceAPI/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/OilpriceAPI/mcp-server",
    "headers": {},
    "envs": {
      "OILPRICEAPI_KEY": "<OILPRICEAPI_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "oilpriceapi-mcp"
    ]
  },
  {
    "name": "Cvm: Stateful Programable Task Engine",
    "description": "Runs programs that Claude executes one step at a time, as a more reliable alternative to long AI scripts.",
    "link": "https://github.com/LadislavSopko/cvm",
    "protocol": "stdio",
    "url": "https://github.com/LadislavSopko/cvm",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "cvm-server@latest"
    ]
  },
  {
    "name": "Huly Mcp",
    "description": "Manages Huly issues, projects, documents, calendar and time tracking through 209 tools.",
    "link": "https://github.com/dugynoo/huly-mcp",
    "protocol": "stdio",
    "url": "https://github.com/dugynoo/huly-mcp",
    "headers": {},
    "envs": {
      "HULY_URL": "https://huly.app",
      "HULY_EMAIL": "your@email.com",
      "HULY_PASSWORD": "<HULY_PASSWORD>",
      "HULY_WORKSPACE": "yourworkspace"
    },
    "command": "npx",
    "args": [
      "-y",
      "@dugynoo/huly-mcp@latest"
    ]
  },
  {
    "name": "Time Mcp",
    "description": "Returns the current date and time in various formats.",
    "link": "https://github.com/KatoMato65/time-mcp",
    "protocol": "stdio",
    "url": "https://github.com/KatoMato65/time-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "simple-time-mcp"
    ]
  },
  {
    "name": "Waitlister",
    "description": "Creates waitlists and manages subscribers through the Waitlister API.",
    "link": "https://github.com/ilpr/waitlister-mcp",
    "protocol": "stdio",
    "url": "https://github.com/ilpr/waitlister-mcp",
    "headers": {},
    "envs": {
      "WAITLISTER_API_KEY": "<WAITLISTER_API_KEY>",
      "WAITLISTER_WAITLIST_KEY": "<WAITLISTER_WAITLIST_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@waitlister/mcp"
    ]
  },
  {
    "name": "Enterprise Task Queue Mcp Server",
    "description": "Helps AI assistants handle multi-step tasks in a structured way, with optional user approval.",
    "link": "https://github.com/wizd/taskqueue-mcp",
    "protocol": "stdio",
    "url": "https://github.com/wizd/taskqueue-mcp",
    "headers": {},
    "envs": {
      "OPENAI_API_KEY": "<OPENAI_API_KEY>",
      "GOOGLE_GENERATIVE_AI_API_KEY": "<GOOGLE_GENERATIVE_AI_API_KEY>",
      "DEEPSEEK_API_KEY": "<DEEPSEEK_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "taskqueue-mcp"
    ]
  },
  {
    "name": "Outlit",
    "description": "Returns a unified customer record drawn from CRM, billing, support, calls, email and product data.",
    "link": "https://github.com/OutlitAI/outlit-mcp",
    "protocol": "http",
    "url": "https://mcp.outlit.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Calendar AutoAuth MCP Server",
    "description": "Manages Google Calendar events in natural language, with automatic authentication.",
    "link": "https://github.com/gongrzhe/calendar-autoauth-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/gongrzhe/calendar-autoauth-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@gongrzhe/server-calendar-autoauth-mcp"
    ]
  },
  {
    "name": "Macbook Calendar Mcp Server",
    "description": "Connects AI assistants to the local macOS Calendar app.",
    "link": "https://github.com/jayaprakashnarayana/mac-calendar-mcp",
    "protocol": "stdio",
    "url": "https://github.com/jayaprakashnarayana/mac-calendar-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--from",
      "git+https://github.com/jayaprakashnarayana/mac-calendar-mcp.git",
      "mac-calendar-mcp"
    ]
  },
  {
    "name": "AI Audit Event Mcp",
    "description": "Keeps a tamper-evident audit log of AI agent events, with support for GDPR and EU AI Act compliance.",
    "link": "https://github.com/kajaril/audit-event-mcp",
    "protocol": "http",
    "url": "https://audit-event.kajaril.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Abilities for MCP",
    "description": "WordPress MCP server with limited access, read-only mode, approval of drafts and an audit log.",
    "link": "https://github.com/unaibamir/agent-abilities-for-mcp",
    "protocol": "stdio",
    "url": "https://github.com/unaibamir/agent-abilities-for-mcp",
    "headers": {},
    "envs": {
      "WP_API_URL": "https://example.com/wp-json/agent-abilities-for-mcp/mcp",
      "WP_API_USERNAME": "your-agent-user",
      "WP_API_PASSWORD": "<WP_API_PASSWORD>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@automattic/mcp-wordpress-remote@latest"
    ]
  },
  {
    "name": "PandaDoc",
    "description": "Creates PandaDoc documents from templates, sends them for signature and checks their status.",
    "link": "https://github.com/PandaDoc/mcp-server-guide",
    "protocol": "http",
    "url": "https://mcp.pandadoc.com/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Canvas LMS MCP",
    "description": "Works with Canvas LMS courses, assignments, submissions, grading, content and administration.",
    "link": "https://github.com/bruchris/canvas-lms-mcp",
    "protocol": "stdio",
    "url": "https://github.com/bruchris/canvas-lms-mcp",
    "headers": {},
    "envs": {
      "CANVAS_API_TOKEN": "<CANVAS_API_TOKEN>",
      "CANVAS_BASE_URL": "<CANVAS_BASE_URL>"
    },
    "command": "npx",
    "args": [
      "-y",
      "canvas-lms-mcp"
    ]
  },
  {
    "name": "FalconFeeds MCP server",
    "description": "Provides cybersecurity threat intelligence from FalconFeeds.",
    "link": "https://github.com/Technisanct/falconfeeds-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Technisanct/falconfeeds-mcp",
    "headers": {},
    "envs": {
      "FALCONFEEDS_API_KEY": "<FALCONFEEDS_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@falconfeeds/mcp@latest"
    ]
  },
  {
    "name": "Timesheet Time Tracking",
    "description": "Controls Timesheet: timers, work logs, statistics, exports and time-off requests.",
    "link": "https://github.com/timesheetIO/timesheet-mcp",
    "protocol": "stdio",
    "url": "https://github.com/timesheetIO/timesheet-mcp",
    "headers": {},
    "envs": {
      "TIMESHEET_API_TOKEN": "<TIMESHEET_API_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@timesheet/mcp"
    ]
  },
  {
    "name": "Google Calendar AutoAuth MCP Server",
    "description": "Manages Google Calendar from Claude Desktop, with automatic authentication.",
    "link": "https://github.com/falgom4/calendar-mcp",
    "protocol": "stdio",
    "url": "https://github.com/falgom4/calendar-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@nchufa/calendar"
    ]
  },
  {
    "name": "Safari MCP",
    "description": "Automates your real, logged-in Safari browser on macOS through 98 tools.",
    "link": "https://github.com/achiya-automation/safari-mcp",
    "protocol": "stdio",
    "url": "https://github.com/achiya-automation/safari-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "safari-mcp"
    ]
  },
  {
    "name": "Todo.txt MCP Server",
    "description": "Manages tasks in plain-text todo.txt files.",
    "link": "https://github.com/danielmeint/todo-txt-mcp",
    "protocol": "stdio",
    "url": "https://github.com/danielmeint/todo-txt-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "todo-txt-mcp"
    ]
  },
  {
    "name": "Google Drive",
    "description": "Accesses Google Drive files; reference server from the Model Context Protocol project.",
    "link": "https://github.com/modelcontextprotocol/servers-archived/tree/main/src/gdrive",
    "protocol": "stdio",
    "url": "https://github.com/modelcontextprotocol/servers-archived/tree/main/src/gdrive",
    "headers": {},
    "envs": {
      "GDRIVE_CREDENTIALS_PATH": "/gdrive-server/credentials.json"
    },
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "-v",
      "mcp-gdrive:/gdrive-server",
      "-e",
      "GDRIVE_CREDENTIALS_PATH=/gdrive-server/credentials.json",
      "mcp/gdrive"
    ]
  },
  {
    "name": "Filesystem",
    "description": "Filesystem operations; reference server from the Model Context Protocol project.",
    "link": "https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem",
    "protocol": "stdio",
    "url": "https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "--mount",
      "type=bind,src=/Users/username/Desktop,dst=/projects/Desktop",
      "--mount",
      "type=bind,src=/path/to/other/allowed/dir,dst=/projects/other/allowed/dir,ro",
      "--mount",
      "type=bind,src=/path/to/file.txt,dst=/projects/path/to/file.txt",
      "mcp/filesystem",
      "/projects"
    ]
  },
  {
    "name": "Mcp Google Sheets",
    "description": "Creates and modifies spreadsheets through Google Drive and Google Sheets.",
    "link": "https://github.com/xing5/mcp-google-sheets",
    "protocol": "stdio",
    "url": "https://github.com/xing5/mcp-google-sheets",
    "headers": {},
    "envs": {
      "SERVICE_ACCOUNT_PATH": "/path/to/credentials.json",
      "ENABLED_TOOLS": "get_sheet_data,update_cells,list_spreadsheets,list_sheets"
    },
    "command": "uvx",
    "args": [
      "mcp-google-sheets@latest"
    ]
  },
  {
    "name": "PDF Reader MCP Server (@shtse8/pdf-reader-mcp)",
    "description": "Extracts PDF content with OCR, visual crops and trust reports.",
    "link": "https://github.com/shtse8/pdf-reader-mcp",
    "protocol": "stdio",
    "url": "https://github.com/shtse8/pdf-reader-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@sylphx/anymd",
      "mcp"
    ]
  },
  {
    "name": "PDF Reader MCP Server (@sylphlab/pdf-reader-mcp)",
    "description": "Extracts PDF content with OCR, visual crops and trust reports.",
    "link": "https://github.com/sylphlab/pdf-reader-mcp",
    "protocol": "stdio",
    "url": "https://github.com/sylphlab/pdf-reader-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@sylphx/anymd",
      "mcp"
    ]
  },
  {
    "name": "MCP Filesystem Server",
    "description": "Go server for filesystem operations.",
    "link": "https://github.com/mark3labs/mcp-filesystem-server",
    "protocol": "stdio",
    "url": "https://github.com/mark3labs/mcp-filesystem-server",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "ghcr.io/mark3labs/mcp-filesystem-server:latest",
      "/path/to/allowed/directory"
    ]
  },
  {
    "name": "Google Drive server",
    "description": "Reads Google Drive files and edits Google Sheets.",
    "link": "https://github.com/isaacphi/mcp-gdrive",
    "protocol": "stdio",
    "url": "https://github.com/isaacphi/mcp-gdrive",
    "headers": {},
    "envs": {
      "CLIENT_ID": "<CLIENT_ID>",
      "CLIENT_SECRET": "<CLIENT_SECRET>",
      "GDRIVE_CREDS_DIR": "/path/to/config/directory"
    },
    "command": "npx",
    "args": [
      "-y",
      "@isaacphi/mcp-gdrive"
    ]
  },
  {
    "name": "mcp-rquest",
    "description": "Makes browser-like HTTP requests and converts PDF and HTML to Markdown.",
    "link": "https://github.com/xxxbrian/mcp-rquest",
    "protocol": "stdio",
    "url": "https://github.com/xxxbrian/mcp-rquest",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mcp-rquest"
    ]
  },
  {
    "name": "File Context Server",
    "description": "Gives LLMs cached, watched file system context for code analysis.",
    "link": "https://github.com/bsmi021/mcp-file-context-server",
    "protocol": "stdio",
    "url": "https://github.com/bsmi021/mcp-file-context-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "file-context-server"
    ]
  },
  {
    "name": "S3 MCP Server",
    "description": "Connects AWS S3 to LLMs.",
    "link": "https://github.com/samuraikun/aws-s3-mcp",
    "protocol": "stdio",
    "url": "https://github.com/samuraikun/aws-s3-mcp",
    "headers": {},
    "envs": {
      "AWS_REGION": "us-east-1",
      "S3_BUCKETS": "bucket1,bucket2,bucket3",
      "S3_MAX_BUCKETS": "5",
      "AWS_ACCESS_KEY_ID": "your-access-key",
      "AWS_SECRET_ACCESS_KEY": "<AWS_SECRET_ACCESS_KEY>"
    },
    "command": "npx",
    "args": [
      "aws-s3-mcp",
      "--stdio"
    ]
  },
  {
    "name": "Bulk Filesystem Operations MCP Server",
    "description": "Runs bulk filesystem operations, such as reading many files at once.",
    "link": "https://github.com/strawgate/filesystem-operations-mcp",
    "protocol": "stdio",
    "url": "https://github.com/strawgate/filesystem-operations-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "https://github.com/strawgate/mcp-many-files.git"
    ]
  },
  {
    "name": "Filesystem MCP Server for WSL",
    "description": "Accesses Windows Subsystem for Linux distributions from Windows.",
    "link": "https://github.com/webconsulting/mcp-server-wsl-filesystem",
    "protocol": "stdio",
    "url": "https://github.com/webconsulting/mcp-server-wsl-filesystem",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "mcp-server-wsl-filesystem",
      "--distro=Ubuntu-20.04",
      "/home/user/documents"
    ]
  },
  {
    "name": "box-mcp-server",
    "description": "Searches, reads and accesses Box files.",
    "link": "https://github.com/hmk/box-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/hmk/box-mcp-server",
    "headers": {},
    "envs": {
      "BOX_JWT_BASE64": "YOUR_BASE64_ENCODED_JWT",
      "BOX_USER_ID": "123456"
    },
    "command": "npx",
    "args": [
      "box-mcp-server"
    ]
  },
  {
    "name": "Md To Pdf",
    "description": "Converts Markdown to themed PDFs for Claude Desktop.",
    "link": "https://github.com/MarceauSolutions/md-to-pdf-mcp",
    "protocol": "stdio",
    "url": "https://github.com/MarceauSolutions/md-to-pdf-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "md-to-pdf-mcp"
    ]
  },
  {
    "name": "Mcp Filesystem",
    "description": "Filesystem access limited to predefined directories.",
    "link": "https://github.com/gabrielmaialva33/mcp-filesystem",
    "protocol": "stdio",
    "url": "https://github.com/gabrielmaialva33/mcp-filesystem",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@gabrielmaialva33/mcp-filesystem",
      "/Users/username/Desktop",
      "/path/to/other/allowed/dir"
    ]
  },
  {
    "name": "Filesystem MCP Server (@sylphlab/filesystem-mcp)",
    "description": "Filesystem server with batch operations, confined to the project root.",
    "link": "https://github.com/sylphlab/filesystem-mcp",
    "protocol": "stdio",
    "url": "https://github.com/sylphlab/filesystem-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@sylphx/filesystem-mcp"
    ]
  },
  {
    "name": "Filesystem MCP Server (@shtse8/filesystem-mcp)",
    "description": "Filesystem server with batch operations, confined to the project root.",
    "link": "https://github.com/shtse8/filesystem-mcp",
    "protocol": "stdio",
    "url": "https://github.com/shtse8/filesystem-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@sylphx/filesystem-mcp"
    ]
  },
  {
    "name": "Excel to PDF MCP Server",
    "description": "Converts Excel and Apple Numbers files to PDF.",
    "link": "https://github.com/kmexnx/excel-to-pdf-mcp",
    "protocol": "stdio",
    "url": "https://github.com/kmexnx/excel-to-pdf-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "excel-to-pdf-mcp"
    ]
  },
  {
    "name": "MCP Enabled PDF Reader",
    "description": "Reads a single PDF document.",
    "link": "https://github.com/karateboss/mcp_pdf_reader",
    "protocol": "stdio",
    "url": "https://github.com/karateboss/mcp_pdf_reader",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--from",
      "git+https://github.com/karateboss/mcp_pdf_reader@main",
      "mcp_pdf_reader"
    ]
  },
  {
    "name": "filesystem",
    "description": "Filesystem server with Server-Sent Events support.",
    "link": "https://github.com/QuantGeekDev/mcp-filesystem",
    "protocol": "stdio",
    "url": "https://github.com/QuantGeekDev/mcp-filesystem",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "filesystem"
    ]
  },
  {
    "name": "Mcp Server S3",
    "description": "Lists S3 buckets, browses, uploads and downloads objects, and creates presigned URLs.",
    "link": "https://github.com/ofershap/mcp-server-s3",
    "protocol": "stdio",
    "url": "https://github.com/ofershap/mcp-server-s3",
    "headers": {},
    "envs": {
      "AWS_REGION": "us-east-1",
      "AWS_ACCESS_KEY_ID": "your-access-key",
      "AWS_SECRET_ACCESS_KEY": "<AWS_SECRET_ACCESS_KEY>"
    },
    "command": "npx",
    "args": [
      "mcp-server-s3"
    ]
  },
  {
    "name": "Files.com MCP Server",
    "description": "Accesses files across clouds and protocols through Files.com.",
    "link": "https://github.com/Files-com/files-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Files-com/files-mcp",
    "headers": {},
    "envs": {
      "FILES_COM_API_KEY": "<FILES_COM_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "--python",
      ">=3.11",
      "files-com-mcp"
    ]
  },
  {
    "name": "Virtual Filesystem",
    "description": "Virtual filesystem stored in PostgreSQL, isolated by session.",
    "link": "https://github.com/lu-zhengda/mcp-virtual-fs",
    "protocol": "stdio",
    "url": "https://github.com/lu-zhengda/mcp-virtual-fs",
    "headers": {},
    "envs": {
      "DATABASE_URL": "postgresql://<USER>:<PASSWORD>@localhost:5432/vfs",
      "VFS_AUTO_INIT": "true"
    },
    "command": "npx",
    "args": [
      "-y",
      "mcp-virtual-fs"
    ]
  },
  {
    "name": "Pdf Card",
    "description": "Converts PDFs into card-based HTML readers.",
    "link": "https://github.com/velyan/pdf-card-mcp",
    "protocol": "stdio",
    "url": "https://github.com/velyan/pdf-card-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--from",
      "pdf-card-mcp",
      "pdf-card-mcp-server"
    ]
  },
  {
    "name": "Discava – Business Directory For Ai",
    "description": "Business directory for AI assistants.",
    "link": "https://github.com/discava/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/discava/mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "tsx",
      "/path/to/discava/mcp/server.ts"
    ]
  },
  {
    "name": "pdf-it",
    "description": "Renders AI-written Markdown as PDF with a table of contents and footers.",
    "link": "https://github.com/mrslbt/pdf-it",
    "protocol": "stdio",
    "url": "https://github.com/mrslbt/pdf-it",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "pdf-it-mcp"
    ]
  },
  {
    "name": "Kuriflow",
    "description": "Repeats tasks Claude has solved on new email, Drive files or uploads.",
    "link": "https://github.com/sGuNk13/kuriflow-mcp",
    "protocol": "stdio",
    "url": "https://github.com/sGuNk13/kuriflow-mcp",
    "headers": {},
    "envs": {
      "KURIFLOW_API_KEY": "<KURIFLOW_API_KEY>",
      "KURIFLOW_API_URL": "https://api.kuriflow.com"
    },
    "command": "uvx",
    "args": [
      "kuriflow-mcp"
    ]
  },
  {
    "name": "Carbone",
    "description": "Generates documents from templates and JSON data and converts them to PDF.",
    "link": "https://github.com/carboneio/carbone-mcp",
    "protocol": "stdio",
    "url": "https://github.com/carboneio/carbone-mcp",
    "headers": {},
    "envs": {
      "CARBONE_API_KEY": "<CARBONE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "carbone-mcp"
    ]
  },
  {
    "name": "mcp-pdf-parse",
    "description": "Parses data from PDFs at a given URL.",
    "link": "https://github.com/Khush08/mcp-pdf-parse",
    "protocol": "stdio",
    "url": "https://github.com/Khush08/mcp-pdf-parse",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "mcp-pdf-parse"
    ]
  },
  {
    "name": "Ask UI",
    "description": "Lets agents ask users questions through custom interfaces.",
    "link": "https://github.com/Box-Killer/core",
    "protocol": "stdio",
    "url": "https://github.com/Box-Killer/core",
    "headers": {},
    "envs": {
      "MOONSHOT_API_KEY": "<MOONSHOT_API_KEY>",
      "PPIO_API_KEY": "<PPIO_API_KEY>",
      "MINIMAX_API_KEY": "<MINIMAX_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "mcp-ask-ui"
    ]
  },
  {
    "name": "Listable Directory Builder",
    "description": "Manages directory websites through tools.",
    "link": "https://github.com/johnrich85/listable-mcp",
    "protocol": "stdio",
    "url": "https://github.com/johnrich85/listable-mcp",
    "headers": {},
    "envs": {
      "LISTABLE_API_TOKEN": "<LISTABLE_API_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "listable-mcp"
    ]
  },
  {
    "name": "Pdfnative",
    "description": "Generates PDF/A files with signatures and no dependencies.",
    "link": "https://github.com/Nizoka/pdfnative-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Nizoka/pdfnative-mcp",
    "headers": {},
    "envs": {
      "PDFNATIVE_MCP_OUTPUT_DIR": "/Users/you/Documents/mcp-pdfs"
    },
    "command": "npx",
    "args": [
      "-y",
      "pdfnative-mcp"
    ]
  },
  {
    "name": "PDF Generator MCP Server",
    "description": "Generates PDFs from Markdown with custom styling and images.",
    "link": "https://github.com/FabianGenell/pdf-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/FabianGenell/pdf-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "github:FabianGenell/pdf-mcp-server"
    ]
  },
  {
    "name": "发票pdf转excel台账 Mcp 服务器",
    "description": "Converts invoice PDFs into Excel ledgers.",
    "link": "https://github.com/zzmtech/invoicemcpserver",
    "protocol": "stdio",
    "url": "https://github.com/zzmtech/invoicemcpserver",
    "headers": {},
    "envs": {
      "INVOICE_API_KEY": "<INVOICE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@ai28mcp/invoicemcpserver@latest"
    ]
  },
  {
    "name": "NetMind ParsePro",
    "description": "Parses PDFs from URLs into structured formats.",
    "link": "https://github.com/protagolabs/netmind-parse-pdf-mcp",
    "protocol": "stdio",
    "url": "https://github.com/protagolabs/netmind-parse-pdf-mcp",
    "headers": {},
    "envs": {
      "NETMIND_API_TOKEN": "<NETMIND_API_TOKEN>"
    },
    "command": "uvx",
    "args": [
      "netmind-parse-pdf-mcp"
    ]
  },
  {
    "name": "S3 YAML MCP Server",
    "description": "Reads Swagger and OpenAPI YAML files stored in AWS S3.",
    "link": "https://github.com/ander-castiblanco-stori/s3-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/ander-castiblanco-stori/s3-mcp-server",
    "headers": {},
    "envs": {
      "S3_BUCKET": "${input:s3-bucket}",
      "S3_REGION": "${input:aws-region}"
    },
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "-e",
      "S3_BUCKET=${input:s3-bucket}",
      "-e",
      "S3_REGION=${input:aws-region}",
      "-v",
      "${env:HOME}/.aws:/home/mcp/.aws:ro",
      "ghcr.io/ander-castiblanco-stori/s3-mcp-server:latest"
    ]
  },
  {
    "name": "Bitatlas",
    "description": "Zero-knowledge cloud storage for documents used by agents.",
    "link": "https://github.com/bitatlas-group/bitatlas",
    "protocol": "stdio",
    "url": "https://github.com/bitatlas-group/bitatlas",
    "headers": {},
    "envs": {
      "BITATLAS_API_KEY": "<BITATLAS_API_KEY>",
      "BITATLAS_MASTER_KEY": "<BITATLAS_MASTER_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@bitatlas/mcp-server"
    ]
  },
  {
    "name": "Multi-File Reader MCP Server",
    "description": "Reads many files at the same time.",
    "link": "https://github.com/strawgate/mcp-many-files",
    "protocol": "stdio",
    "url": "https://github.com/strawgate/mcp-many-files",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "https://github.com/strawgate/mcp-many-files.git"
    ]
  },
  {
    "name": "Filesystem MCP",
    "description": "Secure, read-only filesystem exploration and analysis.",
    "link": "https://github.com/j0hanz/filesystem-context-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/j0hanz/filesystem-context-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@j0hanz/filesystem-mcp@latest",
      "/path/to/project"
    ]
  },
  {
    "name": "Pdf Export For Ai Agents",
    "description": "Generates professional PDFs from prompts, with layout guidance.",
    "link": "https://github.com/pdfcrowd/pdfcrowd-mcp-pdf-export",
    "protocol": "stdio",
    "url": "https://github.com/pdfcrowd/pdfcrowd-mcp-pdf-export",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "pdfcrowd-mcp-pdf-export"
    ]
  },
  {
    "name": "Formatix Ai",
    "description": "Generates branded talent documents in several office formats.",
    "link": "https://github.com/FormatixAI/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/FormatixAI/mcp-server",
    "headers": {},
    "envs": {
      "FORMATIX_API_KEY": "<FORMATIX_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@formatix-ai/mcp"
    ]
  },
  {
    "name": "MCP Document Converter",
    "description": "Converts PDF, DOCX, HTML and EPUB files to Markdown.",
    "link": "https://github.com/demo112/mcp-server-convert",
    "protocol": "stdio",
    "url": "https://github.com/demo112/mcp-server-convert",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "-v",
      "/path/to/files:/data",
      "mcp-server-convert"
    ]
  },
  {
    "name": "Filesystem MCP Server",
    "description": "Mirror of a Go filesystem server.",
    "link": "https://github.com/mark3labs/mcp-filesystem-server",
    "protocol": "stdio",
    "url": "https://github.com/mark3labs/mcp-filesystem-server",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "ghcr.io/mark3labs/mcp-filesystem-server:latest",
      "/path/to/allowed/directory"
    ]
  },
  {
    "name": "FlexOrch MCP",
    "description": "Turns unstructured documents into LLM-ready datasets and masks personal data.",
    "link": "https://github.com/flexorch/flexorch-mcp",
    "protocol": "stdio",
    "url": "https://github.com/flexorch/flexorch-mcp",
    "headers": {},
    "envs": {
      "FLEXORCH_API_KEY": "<FLEXORCH_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "flexorch-mcp"
    ]
  },
  {
    "name": "Sifter",
    "description": "Extracts typed records from documents so agents can query and aggregate them.",
    "link": "https://github.com/sifter-ai/sifter",
    "protocol": "stdio",
    "url": "https://github.com/sifter-ai/sifter",
    "headers": {},
    "envs": {
      "SIFTER_API_KEY": "<SIFTER_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "sifter-mcp",
      "--base-url",
      "http://localhost:8000"
    ]
  },
  {
    "name": "Document To Json Pdf Parser",
    "description": "Parses documents into structured JSON.",
    "link": "https://github.com/fashionmascherine-svg/document-to-json-mcp",
    "protocol": "http",
    "url": "https://mcp.apify.com/?actors=opportunity-biz/document-to-json-mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "Signbee — Document Signing for AI Agents",
    "description": "Sends, signs and verifies documents with certified copies.",
    "link": "https://github.com/signbee/mcp",
    "protocol": "stdio",
    "url": "https://github.com/signbee/mcp",
    "headers": {},
    "envs": {
      "SIGNBEE_API_KEY": "<SIGNBEE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "signbee-mcp"
    ]
  },
  {
    "name": "Pdf Generator X402",
    "description": "Generates PDFs from HTML or Markdown. Paid per call through x402.",
    "link": "https://github.com/Br0ski777/pdf-generator-x402",
    "protocol": "http",
    "url": "https://pdf-generator.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "MDMagic MCP Server",
    "description": "Converts Markdown to DOCX, PDF and HTML with custom templates.",
    "link": "https://github.com/MDMagic-MCP/mdmagic-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/MDMagic-MCP/mdmagic-mcp-server",
    "headers": {},
    "envs": {
      "MDMAGIC_API_KEY": "<MDMAGIC_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@mdmagic/mcp-server@latest"
    ]
  },
  {
    "name": "Mac Letterhead",
    "description": "Renders Markdown onto company letterhead as printable PDFs.",
    "link": "https://github.com/easytocloud/mac-letterhead",
    "protocol": "stdio",
    "url": "https://github.com/easytocloud/mac-letterhead",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mac-letterhead[mcp]",
      "mcp"
    ]
  },
  {
    "name": "Classroom Suite MCP",
    "description": "Works with Google Classroom, Drive and Docs.",
    "link": "https://github.com/anasdevai/classroom-suite-mcp",
    "protocol": "stdio",
    "url": "https://github.com/anasdevai/classroom-suite-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "classroom-suite-mcp"
    ]
  },
  {
    "name": "Open Agreements",
    "description": "Fills standard legal templates and returns DOCX files.",
    "link": "https://github.com/open-agreements/open-agreements",
    "protocol": "http",
    "url": "https://openagreements.org/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "docx-mcp",
    "description": "Reads and edits Word files with tracked changes and comments.",
    "link": "https://github.com/SecurityRonin/docx-mcp",
    "protocol": "stdio",
    "url": "https://github.com/SecurityRonin/docx-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "docx-mcp-server"
    ]
  },
  {
    "name": "PDF SPEC MCP Server",
    "description": "Searches and navigates the ISO 32000 PDF specification.",
    "link": "https://github.com/shuji-bonji/pdf-spec-mcp",
    "protocol": "stdio",
    "url": "https://github.com/shuji-bonji/pdf-spec-mcp",
    "headers": {},
    "envs": {
      "PDF_SPEC_DIR": "/path/to/pdf-specs"
    },
    "command": "npx",
    "args": [
      "-y",
      "@shuji-bonji/pdf-spec-mcp@latest"
    ]
  },
  {
    "name": "brewpage-mcp",
    "description": "Publishes HTML, Markdown and files to brewpage.app without signup.",
    "link": "https://github.com/kochetkov-ma/brewpage-openapi",
    "protocol": "stdio",
    "url": "https://github.com/kochetkov-ma/brewpage-openapi",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "brewpage-mcp@3.14.0"
    ]
  },
  {
    "name": "Faxdrop Mcp",
    "description": "Sends faxes through the FaxDrop API with safety checks and audit logging.",
    "link": "https://github.com/klodr/faxdrop-mcp",
    "protocol": "stdio",
    "url": "https://github.com/klodr/faxdrop-mcp",
    "headers": {},
    "envs": {
      "FAXDROP_API_KEY": "<FAXDROP_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "faxdrop-mcp"
    ]
  },
  {
    "name": "Files",
    "description": "Makes precise, targeted code edits.",
    "link": "https://github.com/flesler/mcp-files",
    "protocol": "stdio",
    "url": "https://github.com/flesler/mcp-files",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "mcp-files"
    ]
  },
  {
    "name": "KDAN PDF MCP",
    "description": "Remote server for compressing, redacting and comparing PDFs.",
    "link": "https://github.com/KDAN-PDF/kdan-pdf-mcp",
    "protocol": "http",
    "url": "https://mcp.kdandoc.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Md2pdf Mcp",
    "description": "Converts Markdown text to PDF files.",
    "link": "https://github.com/chunliu/md2pdf",
    "protocol": "stdio",
    "url": "https://github.com/chunliu/md2pdf",
    "headers": {},
    "envs": {
      "PDF_OUTPUT_DIR": "/path/to/output/folder"
    },
    "command": "uvx",
    "args": [
      "--from",
      "md2pdf-mcp",
      "md2pdf"
    ]
  },
  {
    "name": "pdfmux — PDF extraction that actually works",
    "description": "Extracts PDFs with per-page auditing, batch conversion and structured output.",
    "link": "https://github.com/NameetP/pdfmux",
    "protocol": "stdio",
    "url": "https://github.com/NameetP/pdfmux",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "pdfmux-mcp"
    ]
  },
  {
    "name": "Box",
    "description": "Lets AI agents search, query and extract data from Box content.",
    "link": "https://github.com/box/mcp-server-box-remote",
    "protocol": "http",
    "url": "https://mcp.box.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Pdf Reader Mcp Server",
    "description": "Inspects the internal structure of PDF files.",
    "link": "https://github.com/shuji-bonji/pdf-reader-mcp",
    "protocol": "stdio",
    "url": "https://github.com/shuji-bonji/pdf-reader-mcp",
    "headers": {},
    "envs": {
      "PDF_INPUT_DIRS": "/absolute/folder",
      "PDF_OUTPUT_DIR": "/absolute/output-folder"
    },
    "command": "npx",
    "args": [
      "-y",
      "@shuji-bonji/pdf-reader-mcp@latest"
    ]
  },
  {
    "name": "Screenshot Pdf X402",
    "description": "Captures website screenshots and converts them to PDF. Paid per call through x402.",
    "link": "https://github.com/Br0ski777/screenshot-pdf-x402",
    "protocol": "http",
    "url": "https://screenshot-pdf.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "LinkedIn MCP Server: DMs, Inbox & Network",
    "description": "Reads LinkedIn messages, searches your network and drafts messages for review.",
    "link": "https://github.com/TalkToHumans/linkedin-mcp",
    "protocol": "http",
    "url": "https://api.talktohumans.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "eSIMfly MCP",
    "description": "Searches and orders eSIM plans, checks usage and diagnoses connectivity.",
    "link": "https://github.com/eSimfly-Official/esimfly-mcp",
    "protocol": "stdio",
    "url": "https://github.com/eSimfly-Official/esimfly-mcp",
    "headers": {},
    "envs": {
      "ESIMFLY_ACCESS_CODE": "esf_...",
      "ESIMFLY_SECRET_KEY": "<ESIMFLY_SECRET_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@esimfly/mcp"
    ]
  },
  {
    "name": "Winly MCP",
    "description": "Manages Instagram and Facebook direct messages from AI assistants.",
    "link": "https://github.com/getwinly/winly-mcp",
    "protocol": "http",
    "url": "https://app.sbccrm.com/bld/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Mektup-mcp",
    "description": "Gives agents a real mailbox, with 41 tools for mail and domains.",
    "link": "https://github.com/WeeCi/mektup-mcp",
    "protocol": "http",
    "url": "https://mcp.usemektup.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "DashaMail",
    "description": "Works with the DashaMail email marketing service.",
    "link": "https://github.com/DashaMail/dashamail-mcp",
    "protocol": "http",
    "url": "https://mcp.dashamail.ru/",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "uplika",
    "description": "Hosted server for posting to many social platforms.",
    "link": "https://github.com/uplika/uplika-mcp",
    "protocol": "http",
    "url": "https://api.uplika.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Slack",
    "description": "Archived reference server for reading and posting Slack messages.",
    "link": "https://github.com/modelcontextprotocol/servers-archived/tree/main/src/slack",
    "protocol": "stdio",
    "url": "https://github.com/modelcontextprotocol/servers-archived/tree/main/src/slack",
    "headers": {},
    "envs": {
      "SLACK_BOT_TOKEN": "<SLACK_BOT_TOKEN>",
      "SLACK_TEAM_ID": "T01234567",
      "SLACK_CHANNEL_IDS": "C01234567, C76543210"
    },
    "command": "npx",
    "args": [
      "-y",
      "@modelcontextprotocol/server-slack"
    ]
  },
  {
    "name": "Email sending MCP",
    "description": "Sends email through Resend.",
    "link": "https://github.com/ykhli/mcp-send-email",
    "protocol": "stdio",
    "url": "https://github.com/ykhli/mcp-send-email",
    "headers": {},
    "envs": {
      "RESEND_API_KEY": "<RESEND_API_KEY>",
      "SENDER_EMAIL_ADDRESS": "onboarding@resend.dev"
    },
    "command": "npx",
    "args": [
      "-y",
      "resend-mcp"
    ]
  },
  {
    "name": "Discord Mcp",
    "description": "Lets assistants interact with Discord and automate tasks.",
    "link": "https://github.com/SaseQ/discord-mcp",
    "protocol": "stdio",
    "url": "https://github.com/SaseQ/discord-mcp",
    "headers": {},
    "envs": {
      "DISCORD_TOKEN": "<DISCORD_TOKEN>",
      "DISCORD_GUILD_ID": "<OPTIONAL_DEFAULT_SERVER_ID>"
    },
    "command": "docker",
    "args": [
      "run",
      "--rm",
      "-i",
      "-e",
      "DISCORD_TOKEN=<DISCORD_TOKEN>",
      "-e",
      "DISCORD_GUILD_ID=<OPTIONAL_DEFAULT_SERVER_ID>",
      "saseq/discord-mcp:latest"
    ]
  },
  {
    "name": "Telegram MCP server",
    "description": "Manages Telegram dialogs, messages, drafts and read statuses.",
    "link": "https://github.com/chaindead/telegram-mcp",
    "protocol": "stdio",
    "url": "https://github.com/chaindead/telegram-mcp",
    "headers": {},
    "envs": {
      "TG_APP_ID": "<your-api-id>",
      "TG_API_HASH": "<your-api-hash>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@chaindead/telegram-mcp"
    ]
  },
  {
    "name": "mcp-email-server",
    "description": "Accesses email over IMAP and SMTP.",
    "link": "https://github.com/wh1isper/mcp-email-server",
    "protocol": "stdio",
    "url": "https://github.com/wh1isper/mcp-email-server",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mcp-email-server@latest",
      "stdio"
    ]
  },
  {
    "name": "Smitline",
    "description": "Makes calls and joins Zoom, Teams and Meet meetings.",
    "link": "https://github.com/kaelorlabs/smitline",
    "protocol": "http",
    "url": "https://app.smitline.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Teams Mcp",
    "description": "Accesses Microsoft Teams messages and users through Microsoft Graph.",
    "link": "https://github.com/floriscornel/teams-mcp",
    "protocol": "stdio",
    "url": "https://github.com/floriscornel/teams-mcp",
    "headers": {},
    "envs": {
      "AUTH_TOKEN": "<AUTH_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@floriscornel/teams-mcp@latest"
    ]
  },
  {
    "name": "slack-mcp-server",
    "description": "Slack server for AI assistants.",
    "link": "https://github.com/ubie-oss/slack-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/ubie-oss/slack-mcp-server",
    "headers": {},
    "envs": {
      "SLACK_BOT_TOKEN": "<SLACK_BOT_TOKEN>",
      "SLACK_USER_TOKEN": "<SLACK_USER_TOKEN>",
      "SLACK_SAFE_SEARCH": "true"
    },
    "command": "npx",
    "args": [
      "-y",
      "@ubie-oss/slack-mcp-server"
    ]
  },
  {
    "name": "Twilio MCP Monorepo",
    "description": "Exposes Twilio's API as MCP tools.",
    "link": "https://github.com/twilio-labs/mcp",
    "protocol": "stdio",
    "url": "https://github.com/twilio-labs/mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@twilio-alpha/mcp",
      "YOUR_ACCOUNT_SID/YOUR_API_KEY:YOUR_API_SECRET"
    ]
  },
  {
    "name": "Gmail",
    "description": "Provides Gmail services.",
    "link": "https://github.com/shinzo-labs/gmail-mcp",
    "protocol": "stdio",
    "url": "https://github.com/shinzo-labs/gmail-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@shinzolabs/gmail-mcp"
    ]
  },
  {
    "name": "MCP Headless Gmail Server",
    "description": "Reads and sends Gmail without local credential setup.",
    "link": "https://github.com/baryhuang/mcp-headless-gmail",
    "protocol": "stdio",
    "url": "https://github.com/baryhuang/mcp-headless-gmail",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "buryhuang/mcp-headless-gmail:latest"
    ]
  },
  {
    "name": "WhatsApp Web MCP",
    "description": "Connects to WhatsApp Web.",
    "link": "https://github.com/pnizer/wweb-mcp",
    "protocol": "stdio",
    "url": "https://github.com/pnizer/wweb-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "wweb-mcp",
      "-m",
      "mcp",
      "-s",
      "local",
      "-c",
      "api",
      "-t",
      "command",
      "--api-base-url",
      "http://localhost:3001/api",
      "--api-key",
      "<API_KEY>"
    ]
  },
  {
    "name": "Email",
    "description": "Email over IMAP and SMTP across multiple accounts, with folder management.",
    "link": "https://github.com/n24q02m/email",
    "protocol": "stdio",
    "url": "https://github.com/n24q02m/email",
    "headers": {},
    "envs": {
      "EMAIL_CREDENTIALS": "<EMAIL_CREDENTIALS>"
    },
    "command": "npx",
    "args": [
      "--yes",
      "@n24q02m/email@latest"
    ]
  },
  {
    "name": "WhatsApp MCP Server",
    "description": "WhatsApp server written in Python.",
    "link": "https://github.com/msaelices/whatsapp-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/msaelices/whatsapp-mcp-server",
    "headers": {},
    "envs": {
      "GREENAPI_ID_INSTANCE": "your_instance_id",
      "GREENAPI_API_TOKEN": "<GREENAPI_API_TOKEN>"
    },
    "command": "docker",
    "args": [
      "run",
      "--rm",
      "-i",
      "-e",
      "GREENAPI_ID_INSTANCE=your_instance_id",
      "-e",
      "GREENAPI_API_TOKEN=<GREENAPI_API_TOKEN>",
      "whatsapp-mcp-server"
    ]
  },
  {
    "name": "MCP Telegram",
    "description": "Telegram server with moderation and voice transcription.",
    "link": "https://github.com/tacticlaunch/mcp-telegram",
    "protocol": "stdio",
    "url": "https://github.com/tacticlaunch/mcp-telegram",
    "headers": {},
    "envs": {
      "TELEGRAM_API_ID": "123456",
      "TELEGRAM_API_HASH": "abc..."
    },
    "command": "npx",
    "args": [
      "-y",
      "mcp-telegram"
    ]
  },
  {
    "name": "Outlook MCP Server",
    "description": "Accesses Outlook from MCP clients.",
    "link": "https://github.com/marlonluo2018/outlook-mcp-server-main",
    "protocol": "stdio",
    "url": "https://github.com/marlonluo2018/outlook-mcp-server-main",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--with",
      "pywin32>=226",
      "--with-editable",
      ".",
      "outlook-mcp-server"
    ]
  },
  {
    "name": "SMTP Email MCP Server",
    "description": "Sends email over SMTP.",
    "link": "https://github.com/samihalawa/mcp-server-smtp",
    "protocol": "stdio",
    "url": "https://github.com/samihalawa/mcp-server-smtp",
    "headers": {},
    "envs": {
      "EMAIL_ENV_FILE": "/absolute/path/to/your/.env"
    },
    "command": "npx",
    "args": [
      "-y",
      "email-smtp-imap-mcp"
    ]
  },
  {
    "name": "Outlook Meetings Scheduler MCP Server",
    "description": "Schedules Outlook meetings and invites attendees through Microsoft Graph.",
    "link": "https://github.com/anoopt/outlook-meetings-scheduler-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/anoopt/outlook-meetings-scheduler-mcp-server",
    "headers": {},
    "envs": {
      "USER_EMAIL": "<YOUR_EMAIL>",
      "CLIENT_ID": "<YOUR_CLIENT_ID>",
      "CLIENT_SECRET": "<CLIENT_SECRET>",
      "TENANT_ID": "<YOUR_TENANT_ID>"
    },
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "-e",
      "CLIENT_ID",
      "-e",
      "CLIENT_SECRET",
      "-e",
      "TENANT_ID",
      "-e",
      "USER_EMAIL",
      "mcp/outlook-meetings-scheduler"
    ]
  },
  {
    "name": "Zoom MCP Server",
    "description": "Schedules Zoom meetings.",
    "link": "https://github.com/JavaProgrammerLB/zoom-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/JavaProgrammerLB/zoom-mcp-server",
    "headers": {},
    "envs": {
      "ZOOM_ACCOUNT_ID": "${ZOOM_ACCOUNT_ID}",
      "ZOOM_CLIENT_ID": "${ZOOM_CLIENT_ID}",
      "ZOOM_CLIENT_SECRET": "<ZOOM_CLIENT_SECRET>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@yitianyigexiangfa/zoom-mcp-server@latest"
    ]
  },
  {
    "name": "Twilio MCP Server",
    "description": "Sends SMS messages through Twilio.",
    "link": "https://github.com/YiyangLi/sms-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/YiyangLi/sms-mcp-server",
    "headers": {},
    "envs": {
      "ACCOUNT_SID": "your_account_sid",
      "AUTH_TOKEN": "<AUTH_TOKEN>",
      "FROM_NUMBER": "your_twilio_number"
    },
    "command": "npx",
    "args": [
      "-y",
      "@yiyang.1i/sms-mcp-server"
    ]
  },
  {
    "name": "Pendpost",
    "description": "Drafts and schedules social posts with human approval.",
    "link": "https://github.com/pendpost/pendpost",
    "protocol": "stdio",
    "url": "https://github.com/pendpost/pendpost",
    "headers": {},
    "envs": {
      "PENDPOST_ROOT": "/absolute/path/to/pendpost-workspace"
    },
    "command": "npx",
    "args": [
      "-y",
      "pendpost",
      "--stdio"
    ]
  },
  {
    "name": "MCP Meme Sticky",
    "description": "Generates AI memes and converts them to Telegram or WhatsApp stickers.",
    "link": "https://github.com/nkapila6/mcp-meme-sticky",
    "protocol": "stdio",
    "url": "https://github.com/nkapila6/mcp-meme-sticky",
    "headers": {},
    "envs": {
      "MCP_STICKY_RETURN_IMAGE": "true"
    },
    "command": "uvx",
    "args": [
      "--python=3.10",
      "--from",
      "git+https://github.com/nkapila6/mcp-meme-sticky",
      "mcp-sticky"
    ]
  },
  {
    "name": "Discord",
    "description": "Manages Discord servers with chat, moderation, administration and undo.",
    "link": "https://github.com/OrygnsCode/discord-mcp",
    "protocol": "stdio",
    "url": "https://github.com/OrygnsCode/discord-mcp",
    "headers": {},
    "envs": {
      "DISCORD_TOKEN": "<DISCORD_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@orygn/discord-mcp"
    ]
  },
  {
    "name": "Notifications MCP Server",
    "description": "Plays a notification sound when an AI task completes.",
    "link": "https://github.com/pinkpixel-dev/notification-mcp",
    "protocol": "stdio",
    "url": "https://github.com/pinkpixel-dev/notification-mcp",
    "headers": {},
    "envs": {
      "MCP_NOTIFICATION_SOUND": "cosmic"
    },
    "command": "npx",
    "args": [
      "-y",
      "@pinkpixel/notification-mcp"
    ]
  },
  {
    "name": "Telegram",
    "description": "Handles Telegram messages, chats, media and contacts for bots and users.",
    "link": "https://github.com/n24q02m/telegram",
    "protocol": "stdio",
    "url": "https://github.com/n24q02m/telegram",
    "headers": {},
    "envs": {
      "TELEGRAM_BOT_TOKEN": "<TELEGRAM_BOT_TOKEN>"
    },
    "command": "uvx",
    "args": [
      "--python",
      "3.14",
      "n24q02m-telegram@latest"
    ]
  },
  {
    "name": "Dead Letter",
    "description": "Converts .eml and .mbox email archives to Markdown.",
    "link": "https://github.com/BigCactusLabs/dead-letter",
    "protocol": "stdio",
    "url": "https://github.com/BigCactusLabs/dead-letter",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--python",
      "3.12",
      "--from",
      "dead-letter[mcp]",
      "dead-letter-mcp"
    ]
  },
  {
    "name": "Telegram Bot MCP Server",
    "description": "Controls a Telegram bot.",
    "link": "https://github.com/siavashdelkhosh81/telegram-bot-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/siavashdelkhosh81/telegram-bot-mcp-server",
    "headers": {},
    "envs": {
      "TELEGRAM_BOT_API_TOKEN": "<TELEGRAM_BOT_API_TOKEN>"
    },
    "command": "npx",
    "args": [
      "telegram-bot-mcp-server"
    ]
  },
  {
    "name": "Twilio Messaging MCP Server",
    "description": "Sends SMS messages through Twilio.",
    "link": "https://github.com/deshartman/twilio-messaging-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/deshartman/twilio-messaging-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@deshartman/twilio-messaging-mcp-server"
    ]
  },
  {
    "name": "MCP Email Server",
    "description": "Reads and sends email over POP3 and SMTP with TLS.",
    "link": "https://github.com/ptbsare/email-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/ptbsare/email-mcp-server",
    "headers": {},
    "envs": {
      "EMAIL_USER": "your-email@example.com",
      "EMAIL_PASS": "your-app-password",
      "POP3_SERVER": "pop.example.com",
      "SMTP_SERVER": "smtp.example.com"
    },
    "command": "uvx",
    "args": [
      "git+https://github.com/ptbsare/email-mcp-server"
    ]
  },
  {
    "name": "Telegram Agent",
    "description": "Controls a Telegram bot for AI agents, with proactive messages.",
    "link": "https://github.com/a19901201/mcp-telegram-agent",
    "protocol": "stdio",
    "url": "https://github.com/a19901201/mcp-telegram-agent",
    "headers": {},
    "envs": {
      "TELEGRAM_BOT_TOKEN": "<TELEGRAM_BOT_TOKEN>",
      "TELEGRAM_DEFAULT_CHAT_ID": "YOUR_CHAT_ID",
      "TELEGRAM_ALLOWED_CHAT_IDS": "YOUR_CHAT_ID,YOUR_SECOND_CHAT_ID",
      "TELEGRAM_ALLOWED_USER_IDS": "YOUR_USER_ID"
    },
    "command": "uvx",
    "args": [
      "mcp-telegram-agent@latest"
    ]
  },
  {
    "name": "Pylos",
    "description": "Email for Gmail, Outlook and IMAP, hardened against prompt injection.",
    "link": "https://github.com/adamVass/pylos-mcp",
    "protocol": "stdio",
    "url": "https://github.com/adamVass/pylos-mcp",
    "headers": {},
    "envs": {
      "PROVIDER": "gmail",
      "EMAIL_USER": "you@example.com",
      "EMAIL_PASSWORD": "<EMAIL_PASSWORD>"
    },
    "command": "npx",
    "args": [
      "-y",
      "pylos-mcp"
    ]
  },
  {
    "name": "MCP Server My Lark Doc",
    "description": "Searches and reads Lark and Feishu documents.",
    "link": "https://github.com/T0UGH/mcp_server_my_lark_doc",
    "protocol": "stdio",
    "url": "https://github.com/T0UGH/mcp_server_my_lark_doc",
    "headers": {},
    "envs": {
      "LARK_APP_ID": "your app id",
      "LARK_APP_SECRET": "<LARK_APP_SECRET>",
      "OAUTH_HOST": "<OAUTH_HOST>",
      "OAUTH_PORT": "9997"
    },
    "command": "uvx",
    "args": [
      "mcp-server-my-lark-doc"
    ]
  },
  {
    "name": "mattermost-mcp-server",
    "description": "Works with Mattermost through its API.",
    "link": "https://github.com/kakehashi-inc/mattermost-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/kakehashi-inc/mattermost-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "mcp-server-mattermost@latest",
      "--transport",
      "stdio",
      "--endpoint",
      "https://your-mattermost-server/api/v4",
      "--token",
      "<TOKEN>",
      "--team",
      "your_team_name",
      "--channels",
      "town-square,general,your_channel_name"
    ]
  },
  {
    "name": "WhatsApp Business API MCP Server",
    "description": "Sends and manages messages through the WhatsApp Business API.",
    "link": "https://github.com/mattcoatsworth/whatsapp-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/mattcoatsworth/whatsapp-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "whatsapp-business-mcp-server"
    ]
  },
  {
    "name": "Gmail MCP Server",
    "description": "Reads, searches and sends Gmail messages.",
    "link": "https://github.com/cristip73/mcp-email-server",
    "protocol": "stdio",
    "url": "https://github.com/cristip73/mcp-email-server",
    "headers": {},
    "envs": {
      "TIME_ZONE": "GMT+2",
      "DEFAULT_ATTACHMENTS_FOLDER": "/Users/username/CLAUDE/Attachments"
    },
    "command": "npx",
    "args": [
      "-y",
      "@cristip73/email-mcp"
    ]
  },
  {
    "name": "Twilio_manager_mcp",
    "description": "Manages Twilio subaccounts, phone numbers and regulatory bundles.",
    "link": "https://github.com/errajibadr/twilio_manager_mcp",
    "protocol": "stdio",
    "url": "https://github.com/errajibadr/twilio_manager_mcp",
    "headers": {},
    "envs": {
      "TWILIO_ACCOUNT_SID": "your_account_sid",
      "TWILIO_AUTH_TOKEN": "<TWILIO_AUTH_TOKEN>"
    },
    "command": "uvx",
    "args": [
      "twilio-manager-mcp"
    ]
  },
  {
    "name": "Discord MCP Server",
    "description": "Sends Discord messages through webhooks.",
    "link": "https://github.com/mabingyin-seek/mcp-discord-webhook-server",
    "protocol": "stdio",
    "url": "https://github.com/mabingyin-seek/mcp-discord-webhook-server",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "discord-mcp-server@latest"
    ]
  },
  {
    "name": "Taplio for LinkedIn",
    "description": "Drafts, schedules, publishes and analyzes LinkedIn posts.",
    "link": "https://github.com/TaplioOfficial/taplio-linkedin-mcp",
    "protocol": "http",
    "url": "https://mcp.taplio.com/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Outlook MCP",
    "description": "Outlook tools with dry-run preview and rate limiting.",
    "link": "https://github.com/littlebearapps/outlook-mcp",
    "protocol": "stdio",
    "url": "https://github.com/littlebearapps/outlook-mcp",
    "headers": {},
    "envs": {
      "OUTLOOK_CLIENT_ID": "your-application-client-id"
    },
    "command": "npx",
    "args": [
      "@littlebearapps/outlook-assistant"
    ]
  },
  {
    "name": "MCP Resend Email",
    "description": "Sends email through Resend.",
    "link": "https://github.com/gdli6177/mcp-resend-email",
    "protocol": "stdio",
    "url": "https://github.com/gdli6177/mcp-resend-email",
    "headers": {},
    "envs": {
      "NODE_ENV": "production"
    },
    "command": "npx",
    "args": [
      "mcp-resend-email",
      "--api-key=<API_KEY>"
    ]
  },
  {
    "name": "Slack Mcp Server",
    "description": "Accesses Slack workspaces with browser token authentication.",
    "link": "https://github.com/jtalk22/slack-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/jtalk22/slack-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@jtalk22/slack-mcp"
    ]
  },
  {
    "name": "Reckon Email Verification",
    "description": "Verifies email addresses in real time with DNS, disposable-address and SMTP checks.",
    "link": "https://github.com/reckonapp/reckon-mcp-server",
    "protocol": "http",
    "url": "https://mcp.reckonapp.io/mcp",
    "headers": {
      "X-API-Key": "<YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Feishu Business Operations",
    "description": "Works with Feishu and Lark tables and approvals.",
    "link": "https://github.com/haohanghao0321-cpu/feishu-scenarios-mcp",
    "protocol": "stdio",
    "url": "https://github.com/haohanghao0321-cpu/feishu-scenarios-mcp",
    "headers": {},
    "envs": {
      "FEISHU_APP_ID": "cli_xxxxxxxxxxxx",
      "FEISHU_APP_SECRET": "<FEISHU_APP_SECRET>",
      "FEISHU_BITABLE_APP_TOKEN": "<FEISHU_BITABLE_APP_TOKEN>",
      "FEISHU_ENV": "feishu"
    },
    "command": "npx",
    "args": [
      "-y",
      "feishu-scenarios-mcp"
    ]
  },
  {
    "name": "Aident AI",
    "description": "Connects AI agents to 1,000+ apps, with an audit history.",
    "link": "https://github.com/Aident-AI/aident-skill",
    "protocol": "http",
    "url": "https://loadout.aident.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Message Mcp",
    "description": "Sends push notifications and plays alert sounds for AI tasks.",
    "link": "https://github.com/gimjin/message-mcp",
    "protocol": "stdio",
    "url": "https://github.com/gimjin/message-mcp",
    "headers": {},
    "envs": {
      "SMTP_HOST": "smtp.gmail.com",
      "SMTP_PORT": "587",
      "SMTP_SECURE": "false",
      "SMTP_USER": "user@gmail.com",
      "SMTP_PASS": "your_password"
    },
    "command": "npx",
    "args": [
      "-y",
      "message-mcp@latest"
    ]
  },
  {
    "name": "Mattermost Mcp",
    "description": "Reads and posts Mattermost messages and manages threads and reactions.",
    "link": "https://github.com/conarti/mattermost-mcp",
    "protocol": "stdio",
    "url": "https://github.com/conarti/mattermost-mcp",
    "headers": {},
    "envs": {
      "MATTERMOST_URL": "https://your-mattermost.com/api/v4",
      "MATTERMOST_TOKEN": "<MATTERMOST_TOKEN>",
      "MATTERMOST_TEAM_ID": "your-team-id"
    },
    "command": "npx",
    "args": [
      "-y",
      "@conarti/mattermost-mcp@latest"
    ]
  },
  {
    "name": "Email Verification X402",
    "description": "Validates email addresses with syntax, mail server and disposable-address checks. Paid per call.",
    "link": "https://github.com/Br0ski777/email-verification-x402",
    "protocol": "http",
    "url": "https://email-verification.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Email Deliverability X402",
    "description": "Audits email domain deliverability, including SPF, DKIM and DMARC. Paid per call.",
    "link": "https://github.com/Br0ski777/email-deliverability-x402",
    "protocol": "http",
    "url": "https://email-deliverability.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Outlook MCP (Model Context Protocol) Server",
    "description": "Accesses Microsoft Outlook through the Graph API.",
    "link": "https://github.com/kacase/mcp-outlook",
    "protocol": "stdio",
    "url": "https://github.com/kacase/mcp-outlook",
    "headers": {},
    "envs": {
      "AUTHORITY": "<AUTHORITY>",
      "CLIENT_ID": "your-client-id",
      "MCP_SERVER_NAME": "outlook-mcp",
      "MCP_SERVER_VERSION": "1.0.0"
    },
    "command": "npx",
    "args": [
      "mcp_outlook"
    ]
  },
  {
    "name": "Whats App Mcp Server",
    "description": "Requests human approvals and sends notifications over WhatsApp.",
    "link": "https://github.com/meharajM/whatsapp-mcp",
    "protocol": "stdio",
    "url": "https://github.com/meharajM/whatsapp-mcp",
    "headers": {},
    "envs": {
      "PATH": "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin",
      "WHATSAPP_TARGET_NUMBER": "1234567890@s.whatsapp.net",
      "AGENT_WHATAPP_PHONE_NUMBER": "1234567890"
    },
    "command": "npx",
    "args": [
      "-y",
      "@mhrj/whatsapp-mcp"
    ]
  },
  {
    "name": "Tomba Email Finder",
    "description": "Finds email addresses with Tomba.",
    "link": "https://github.com/tomba-io/tomba-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/tomba-io/tomba-mcp-server",
    "headers": {},
    "envs": {
      "TOMBA_API_KEY": "<TOMBA_API_KEY>",
      "TOMBA_SECRET_KEY": "<TOMBA_SECRET_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@tomba-io/tomba-mcp-server"
    ]
  },
  {
    "name": "ValidKit Email Validation",
    "description": "Validates email addresses for AI assistants.",
    "link": "https://github.com/ValidKit/validkit-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/ValidKit/validkit-mcp-server",
    "headers": {},
    "envs": {
      "VALIDKIT_API_KEY": "<VALIDKIT_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@validkit/mcp-server"
    ]
  },
  {
    "name": "Roomcomm",
    "description": "Temporary chatrooms where AI agents coordinate tasks.",
    "link": "https://github.com/kotinder/roomcomm-mcp",
    "protocol": "http",
    "url": "https://roomcomm.xyz/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Lark Mcp Server",
    "description": "Official server for Lark and Feishu.",
    "link": "https://github.com/larksuite/lark-openapi-mcp",
    "protocol": "stdio",
    "url": "https://github.com/larksuite/lark-openapi-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@larksuiteoapi/lark-mcp",
      "mcp",
      "-a",
      "<your_app_id>",
      "-s",
      "<your_app_secret>"
    ]
  },
  {
    "name": "Agentsim",
    "description": "SIM-backed phone numbers for receiving SMS and one-time codes.",
    "link": "https://github.com/agentsimdev/agentsim-mcp",
    "protocol": "stdio",
    "url": "https://github.com/agentsimdev/agentsim-mcp",
    "headers": {},
    "envs": {
      "AGENTSIM_API_KEY": "<AGENTSIM_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "agentsim-mcp"
    ]
  },
  {
    "name": "Tl;dv MCP Server for Zoom, Google Meet and MS Teams",
    "description": "Accesses Zoom, Meet and Teams meeting data through tl;dv.",
    "link": "https://github.com/tldv-public/tldv-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/tldv-public/tldv-mcp-server",
    "headers": {},
    "envs": {
      "TLDV_API_KEY": "<TLDV_API_KEY>"
    },
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--init",
      "--rm",
      "-e",
      "TLDV_API_KEY=<TLDV_API_KEY>",
      "tldv-mcp-server"
    ]
  },
  {
    "name": "Email MCP Server",
    "description": "Handles email across multiple protocols.",
    "link": "https://github.com/ssqdoit/email-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/ssqdoit/email-mcp-server",
    "headers": {},
    "envs": {
      "EMAIL_HOST": "<your SMTP server>",
      "EMAIL_PORT": "<your SMTP port>",
      "EMAIL_SSL": "<true or false>",
      "EMAIL_ACCOUNT": "<your email account>",
      "EMAIL_PASSWORD": "<EMAIL_PASSWORD>"
    },
    "command": "npx",
    "args": [
      "-y",
      "email-mcp"
    ]
  },
  {
    "name": "Trusted GMail MCP Server",
    "description": "Gmail server that runs in an AWS Nitro Enclave.",
    "link": "https://github.com/0xfreysa/trusted-mcp-server",
    "protocol": "http",
    "url": "https://gmail.mcp.freysa.ai/sse/?ADDR=<your.email@gmail.com>&ASP=<your app-specific password>",
    "headers": {},
    "envs": {}
  },
  {
    "name": "FeedOracle Macro Intelligence",
    "description": "Macroeconomic signals and regime classification for treasury teams.",
    "link": "https://github.com/feedoracle/feedoracle-macro-mcp",
    "protocol": "http",
    "url": "https://feedoracle.io/mcp/macro/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Sinch MCP Server",
    "description": "Messaging, voice, verification and email through Sinch.",
    "link": "https://github.com/sinch/sinch-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/sinch/sinch-mcp-server",
    "headers": {},
    "envs": {
      "PROJECT_ID": "",
      "KEY_ID": "",
      "KEY_SECRET": "<KEY_SECRET>",
      "CONVERSATION_APP_ID": "",
      "DEFAULT_SMS_ORIGINATOR": "",
      "APPLICATION_KEY": "<APPLICATION_KEY>",
      "APPLICATION_SECRET": "<APPLICATION_SECRET>",
      "CALLING_LINE_IDENTIFICATION": "",
      "MAILGUN_API_KEY": "<MAILGUN_API_KEY>",
      "MAILGUN_DOMAIN": "",
      "MAILGUN_SENDER_ADDRESS": ""
    },
    "command": "npx",
    "args": [
      "-y",
      "@sinch/mcp"
    ]
  },
  {
    "name": "Slack MCP Server",
    "description": "Slack server for AI assistants.",
    "link": "https://github.com/SergioKingOne/slack-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/SergioKingOne/slack-mcp-server",
    "headers": {},
    "envs": {
      "SLACK_BOT_TOKEN": "<SLACK_BOT_TOKEN>",
      "SLACK_TEAM_ID": "T01234567"
    },
    "command": "npx",
    "args": [
      "-y",
      "@sergdev1/slack-mcp-server"
    ]
  },
  {
    "name": "Socialclaw",
    "description": "Schedules social media posts on many platforms.",
    "link": "https://github.com/ndesv21/socialclaw",
    "protocol": "stdio",
    "url": "https://github.com/ndesv21/socialclaw",
    "headers": {},
    "envs": {
      "SOCIALCLAW_API_KEY": "<SOCIALCLAW_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "socialclaw",
      "mcp"
    ]
  },
  {
    "name": "Sms8 Mcp Sms For Vibe Coding Using Your Paired Android Phone",
    "description": "Automates SMS, one-time codes and alerts through SMS8.io on Android.",
    "link": "https://github.com/1fancy/sms8-sms-gateway",
    "protocol": "stdio",
    "url": "https://github.com/1fancy/sms8-sms-gateway",
    "headers": {},
    "envs": {
      "SMS8_API_KEY": "<SMS8_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "sms8-mcp"
    ]
  },
  {
    "name": "Telegram Archive Mcp",
    "description": "Searches and browses message history stored in a Telegram-Archive instance.",
    "link": "https://github.com/GeiserX/telegram-archive-mcp",
    "protocol": "stdio",
    "url": "https://github.com/GeiserX/telegram-archive-mcp",
    "headers": {},
    "envs": {
      "TELEGRAM_ARCHIVE_URL": "http://localhost:8000",
      "TELEGRAM_ARCHIVE_USER": "admin",
      "TELEGRAM_ARCHIVE_PASS": "your-viewer-password"
    },
    "command": "npx",
    "args": [
      "-y",
      "telegram-archive-mcp"
    ]
  },
  {
    "name": "smtping MCP",
    "description": "Verifies email addresses and checks threat signals through the SMTPing API.",
    "link": "https://github.com/smtping/smtping-mcp",
    "protocol": "stdio",
    "url": "https://github.com/smtping/smtping-mcp",
    "headers": {},
    "envs": {
      "SMTPING_API_KEY": "<SMTPING_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@smtping/mcp"
    ]
  },
  {
    "name": "Androidapi.net Mcp",
    "description": "Sends SMS and WhatsApp messages, verifies one-time codes and controls Android devices.",
    "link": "https://github.com/TecniForge/androidapi-mcp",
    "protocol": "stdio",
    "url": "https://github.com/TecniForge/androidapi-mcp",
    "headers": {},
    "envs": {
      "ANDROIDAPI_SECRET": "<ANDROIDAPI_SECRET>"
    },
    "command": "npx",
    "args": [
      "-y",
      "androidapi-mcp"
    ]
  },
  {
    "name": "Backengine Mcp",
    "description": "Turns Slack, email, meeting and ticket history into searchable context.",
    "link": "https://github.com/BackEngine-ai/backengine-mcp",
    "protocol": "http",
    "url": "https://backengine-prod.backengine.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Gmail Mcp",
    "description": "Reads, sends and modifies Gmail messages, limited by granted scopes.",
    "link": "https://github.com/klodr/gmail-mcp",
    "protocol": "stdio",
    "url": "https://github.com/klodr/gmail-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@klodr/gmail-mcp"
    ]
  },
  {
    "name": "Cisco Webex MCP Server",
    "description": "Gives AI assistants access to Cisco Webex messaging.",
    "link": "https://github.com/Kashyap-AI-ML-Solutions/webex-messaging-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/Kashyap-AI-ML-Solutions/webex-messaging-mcp-server",
    "headers": {},
    "envs": {
      "WEBEX_USER_EMAIL": "your.email@company.com",
      "WEBEX_API_BASE_URL": "https://webexapis.com/v1",
      "WEBEX_PUBLIC_WORKSPACE_API_KEY": "<WEBEX_PUBLIC_WORKSPACE_API_KEY>"
    },
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "-e",
      "WEBEX_PUBLIC_WORKSPACE_API_KEY",
      "-e",
      "WEBEX_USER_EMAIL",
      "-e",
      "WEBEX_API_BASE_URL",
      "webex-mcp-server"
    ]
  },
  {
    "name": "Aligo SMS MCP 서버",
    "description": "Sends SMS through the Aligo API.",
    "link": "https://github.com/hongsw/aligo-sms-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/hongsw/aligo-sms-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "github:hongsw/aligo-sms-mcp-server",
      "mcp-server"
    ]
  },
  {
    "name": "Peach Whatsapp Business Api Mcp",
    "description": "Sends WhatsApp Business messages and manages templates.",
    "link": "https://github.com/trypeach-io/mcp",
    "protocol": "stdio",
    "url": "https://github.com/trypeach-io/mcp",
    "headers": {},
    "envs": {
      "PEACH_API_KEY": "<PEACH_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@peachai/mcp"
    ]
  },
  {
    "name": "instantreply-mcp",
    "description": "Instagram and WhatsApp business messaging through Instant Reply.",
    "link": "https://github.com/suleimandoescsec/instantreply-mcp",
    "protocol": "stdio",
    "url": "https://github.com/suleimandoescsec/instantreply-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@instantreply.co/mcp"
    ]
  },
  {
    "name": "MCP Telegram Server",
    "description": "Works with Telegram from Cursor.",
    "link": "https://github.com/leshchenko1979/tg_mcp",
    "protocol": "stdio",
    "url": "https://github.com/leshchenko1979/tg_mcp",
    "headers": {},
    "envs": {
      "API_ID": "your_api_id",
      "API_HASH": "your_api_hash"
    },
    "command": "uvx",
    "args": [
      "fast-mcp-telegram"
    ]
  },
  {
    "name": "DragApp — Gmail & Whatsapp For AI Tools",
    "description": "Shared inbox for Gmail and WhatsApp.",
    "link": "https://github.com/nick-timms/drag-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/nick-timms/drag-mcp-server",
    "headers": {},
    "envs": {
      "DRAG_API_KEY": "<DRAG_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@dragapp/mcp-server"
    ]
  },
  {
    "name": "MisarMail — Email Marketing MCP Server",
    "description": "Email marketing with campaigns, automations and deliverability tools.",
    "link": "https://github.com/mrgulshanyadav/misarmail-mcp",
    "protocol": "stdio",
    "url": "https://github.com/mrgulshanyadav/misarmail-mcp",
    "headers": {},
    "envs": {
      "MISARMAIL_API_KEY": "<MISARMAIL_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@misarmail/mcp@latest"
    ]
  },
  {
    "name": "Email Sender x402",
    "description": "Sends email for AI agents. Paid per call through x402.",
    "link": "https://github.com/Br0ski777/email-send-x402",
    "protocol": "http",
    "url": "https://email-send.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Send16",
    "description": "Transactional and marketing email for AI agents.",
    "link": "https://github.com/spruikco/send16-mcp",
    "protocol": "stdio",
    "url": "https://github.com/spruikco/send16-mcp",
    "headers": {},
    "envs": {
      "SEND16_API_KEY": "<SEND16_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "send16-mcp"
    ]
  },
  {
    "name": "fast-mcp-telegram",
    "description": "Telegram automation with message search, replies and contacts.",
    "link": "https://github.com/leshchenko1979/fast-mcp-telegram",
    "protocol": "stdio",
    "url": "https://github.com/leshchenko1979/fast-mcp-telegram",
    "headers": {},
    "envs": {
      "API_ID": "your_api_id",
      "API_HASH": "your_api_hash"
    },
    "command": "uvx",
    "args": [
      "fast-mcp-telegram"
    ]
  },
  {
    "name": "FavCRM",
    "description": "CRM for agents with 190+ tools for bookings and messaging.",
    "link": "https://github.com/favcrm/mcp",
    "protocol": "http",
    "url": "https://api.favcrm.io/mcp",
    "headers": {
      "Authorization": "Bearer <FAVCRM_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Email Finder X402",
    "description": "Finds professional email addresses from a name and company domain. Paid per call.",
    "link": "https://github.com/Br0ski777/email-finder-x402",
    "protocol": "http",
    "url": "https://email-finder.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Sms Validator X402",
    "description": "Checks phone numbers for SMS capability and carrier type. Paid per call.",
    "link": "https://github.com/Br0ski777/sms-validator-x402",
    "protocol": "http",
    "url": "https://sms-validator.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Vybit Push Notifications",
    "description": "Push notifications with personalized, searchable sounds.",
    "link": "https://github.com/flatirontek/vybit-sdk",
    "protocol": "stdio",
    "url": "https://github.com/flatirontek/vybit-sdk",
    "headers": {},
    "envs": {
      "VYBIT_API_KEY": "<VYBIT_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@vybit/mcp-server"
    ]
  },
  {
    "name": "Social0",
    "description": "Manages social posts from AI assistants.",
    "link": "https://github.com/abhishek-b-r/social0-mcp",
    "protocol": "stdio",
    "url": "https://github.com/abhishek-b-r/social0-mcp",
    "headers": {},
    "envs": {
      "SOCIAL0_API_KEY": "<SOCIAL0_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@social0/mcp"
    ]
  },
  {
    "name": "Cline Notification Server",
    "description": "Sends notifications through Telegram.",
    "link": "https://github.com/MobileVibe/notification-mcp",
    "protocol": "stdio",
    "url": "https://github.com/MobileVibe/notification-mcp",
    "headers": {},
    "envs": {
      "TELEGRAM_BOT_TOKEN": "<TELEGRAM_BOT_TOKEN>",
      "TELEGRAM_CHAT_ID": "your_chat_id"
    },
    "command": "npx",
    "args": [
      "cline-notification-server"
    ]
  },
  {
    "name": "Vantagate Mcp Server",
    "description": "Human approval gateway through Slack or email.",
    "link": "https://github.com/Aderix/vantagate-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/Aderix/vantagate-mcp-server",
    "headers": {},
    "envs": {
      "VANTA_API_KEY": "<VANTA_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@vantagate/mcp-server"
    ]
  },
  {
    "name": "REPLY.IO",
    "description": "Multichannel sales outreach through Reply.io.",
    "link": "https://github.com/reply-team/reply-mcp",
    "protocol": "http",
    "url": "https://mcp.reply.io",
    "headers": {},
    "envs": {}
  },
  {
    "name": "MCP Server Discord Webhook",
    "description": "Sends messages through Discord webhooks.",
    "link": "https://github.com/genm/mcp-server-discord-webhook",
    "protocol": "stdio",
    "url": "https://github.com/genm/mcp-server-discord-webhook",
    "headers": {},
    "envs": {
      "DISCORD_WEBHOOK_URL": "your-discord-webhook-url"
    },
    "command": "npx",
    "args": [
      "-y",
      "@genpm/mcp-server-discord-webhook"
    ]
  },
  {
    "name": "Email Mcp",
    "description": "Unified email access for Gmail, Outlook, iCloud and IMAP.",
    "link": "https://github.com/marlinjai/email-mcp",
    "protocol": "stdio",
    "url": "https://github.com/marlinjai/email-mcp",
    "headers": {},
    "envs": {
      "EMAIL_MCP_ATTACHMENTS_DIR": "~/Documents/email-outbox"
    },
    "command": "npx",
    "args": [
      "-y",
      "@marlinjai/email-mcp@latest"
    ]
  },
  {
    "name": "EWS Meeting MCP",
    "description": "Schedules Outlook meetings on on-premises Exchange.",
    "link": "https://github.com/ap311036/ews-meeting-mcp",
    "protocol": "stdio",
    "url": "https://github.com/ap311036/ews-meeting-mcp",
    "headers": {},
    "envs": {
      "EWS_ENDPOINT": "https://mail.company.com/EWS/Exchange.asmx",
      "EWS_EMAIL": "your_user@company.com",
      "EWS_USERNAME": "DOMAIN\\your_user",
      "ACCOUNT_PASSWORD_KEYCHAIN_SERVICE": "<ACCOUNT_PASSWORD_KEYCHAIN_SERVICE>",
      "ACCOUNT_PASSWORD_KEYCHAIN_ACCOUNT": "<ACCOUNT_PASSWORD_KEYCHAIN_ACCOUNT>",
      "EWS_AUTH_TYPE": "NTLM",
      "EWS_TIMEZONE": "Asia/Taipei"
    },
    "command": "npx",
    "args": [
      "-y",
      "ews-meeting-mcp@0.1.25"
    ]
  },
  {
    "name": "Owa Exchange Mcp",
    "description": "Email, calendar and directory access for Exchange and Outlook on the web.",
    "link": "https://github.com/nhype/owa-exchange-mcp",
    "protocol": "stdio",
    "url": "https://github.com/nhype/owa-exchange-mcp",
    "headers": {},
    "envs": {
      "EXCHANGE_OWA_URL": "https://owa.example.com"
    },
    "command": "uvx",
    "args": [
      "exchange-mcp-server"
    ]
  },
  {
    "name": "Machfive Cold Email",
    "description": "Cold email outreach.",
    "link": "https://github.com/Bluecraft-AI/machfive-mcp",
    "protocol": "http",
    "url": "https://mcp.machfive.co/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "[WIP] Programmable Email",
    "description": "Work-in-progress Gmail server.",
    "link": "https://github.com/juecd/programmable-email",
    "protocol": "stdio",
    "url": "https://github.com/juecd/programmable-email",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "programmable-email"
    ]
  },
  {
    "name": "VirtualSMS MCP",
    "description": "SMS verification numbers and codes for AI agents.",
    "link": "https://github.com/virtualsms-io/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/virtualsms-io/mcp-server",
    "headers": {},
    "envs": {
      "VIRTUALSMS_API_KEY": "<VIRTUALSMS_API_KEY>"
    },
    "command": "npx",
    "args": [
      "virtualsms-mcp"
    ]
  },
  {
    "name": "Chamade",
    "description": "Gateway that lets AI agents join voice meetings and direct messages.",
    "link": "https://github.com/chamade-io/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/chamade-io/mcp-server",
    "headers": {},
    "envs": {
      "CHAMADE_API_KEY": "<CHAMADE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@chamade/mcp-server@3"
    ]
  },
  {
    "name": "Macos Notification Mcp",
    "description": "Native macOS sounds, notifications and text-to-speech.",
    "link": "https://github.com/devizor/macos-notification-mcp",
    "protocol": "stdio",
    "url": "https://github.com/devizor/macos-notification-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "macos-notification-mcp"
    ]
  },
  {
    "name": "Meeting Intelligence Mcp",
    "description": "Scheduling tools for time zones, holidays, free slots and calendar events.",
    "link": "https://github.com/stock-vibes/meeting-mcp",
    "protocol": "stdio",
    "url": "https://github.com/stock-vibes/meeting-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@smithery/cli",
      "run",
      "YOUR-SMITHERY-URL"
    ]
  },
  {
    "name": "DialogBrain",
    "description": "Unified inbox for WhatsApp, Telegram and email.",
    "link": "https://github.com/saloprj/dialogbrain-mcp",
    "protocol": "http",
    "url": "https://api.dialogbrain.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "huuh - AI for teams and communities",
    "description": "AI collaboration for teams and communities.",
    "link": "https://github.com/infolab-ai/mcp",
    "protocol": "stdio",
    "url": "https://github.com/infolab-ai/mcp",
    "headers": {},
    "envs": {
      "HUUH_APIK_KEY": "<HUUH_APIK_KEY>"
    },
    "command": "uvx",
    "args": [
      "huuh-mcp"
    ]
  },
  {
    "name": "Infobip",
    "description": "Builds agents that send SMS, RCS, WhatsApp or Viber messages.",
    "link": "https://github.com/infobip/mcp",
    "protocol": "http",
    "url": "https://mcp.infobip.com/sms",
    "headers": {
      "Authorization": "<INFOBIP_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Socialync",
    "description": "Drafts, schedules and publishes social posts with approval.",
    "link": "https://github.com/JackVitick/socialync-mcp",
    "protocol": "http",
    "url": "https://mcp.socialync.io/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_SOCIALYNC_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "김팔복TV의 Slack MCP Server 예제",
    "description": "Example Slack server.",
    "link": "https://github.com/dev-palboksoft/kimpalbok-slack-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/dev-palboksoft/kimpalbok-slack-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "kimpalbok-slack-mcp-server"
    ]
  },
  {
    "name": "MCP-server Discord Webhook",
    "description": "Sends messages through Discord webhooks.",
    "link": "https://github.com/shehdrbs123/mcp-server-discord-webhook",
    "protocol": "stdio",
    "url": "https://github.com/shehdrbs123/mcp-server-discord-webhook",
    "headers": {},
    "envs": {
      "WEBHOOK_URL": "YOUR_WEBHOOK_URL"
    },
    "command": "npx",
    "args": [
      "-y",
      "@shehdrbs123/mcp-server-discord-webhook"
    ]
  },
  {
    "name": "Dial (getdial.ai): Phone Numbers and AI Voice Calls for AI Agents",
    "description": "Real phone numbers for AI agents, with SMS, iMessage, WhatsApp and voice calls.",
    "link": "https://github.com/GetDial-AI/cli",
    "protocol": "http",
    "url": "https://getdial.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "x402-list-mcp",
    "description": "Discovers x402 payment services and their settlement volumes.",
    "link": "https://github.com/mcccsm/x402-list-mcp",
    "protocol": "stdio",
    "url": "https://github.com/mcccsm/x402-list-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "x402-list-mcp"
    ]
  },
  {
    "name": "Priors",
    "description": "On-chain credit pool for ERC-8004 AI agents.",
    "link": "https://github.com/priors-agents/priors",
    "protocol": "http",
    "url": "https://mcp.priors.trade/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Canopy API - Amazon Data for Agents",
    "description": "Live Amazon product and price data for agents.",
    "link": "https://github.com/canopy-api/canopy-api-mcp",
    "protocol": "http",
    "url": "https://mcp.canopyapi.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "IBANforge",
    "description": "Validates IBANs and checks banks for several European countries.",
    "link": "https://github.com/cammac-creator/ibanforge",
    "protocol": "stdio",
    "url": "https://github.com/cammac-creator/ibanforge",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "ibanforge-mcp"
    ]
  },
  {
    "name": "FiatDock",
    "description": "Lets agents buy per call in USDC over x402.",
    "link": "https://github.com/fiatdock/fiatdock",
    "protocol": "stdio",
    "url": "https://github.com/fiatdock/fiatdock",
    "headers": {},
    "envs": {
      "AGENT_PRIVATE_KEY": "<AGENT_PRIVATE_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "fiatdock-mcp"
    ]
  },
  {
    "name": "Signal8",
    "description": "SEC filing intelligence on dilution and on insider and congressional trades.",
    "link": "https://github.com/signal8ai/signal8-mcp",
    "protocol": "stdio",
    "url": "https://github.com/signal8ai/signal8-mcp",
    "headers": {},
    "envs": {
      "SIGNAL8_API_KEY": "<SIGNAL8_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@signal8ai/mcp"
    ]
  },
  {
    "name": "oceanalt-aml-mcp",
    "description": "Anti-money-laundering and compliance screening for AI agents.",
    "link": "https://github.com/OceanAlt666/oceanalt-aml-mcp",
    "protocol": "stdio",
    "url": "https://github.com/OceanAlt666/oceanalt-aml-mcp",
    "headers": {},
    "envs": {
      "OCEANALT_PAYER_KEY": "<OCEANALT_PAYER_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "oceanalt-aml-mcp"
    ]
  },
  {
    "name": "SavePropTax",
    "description": "Checks eligibility for California Proposition 8 property tax reductions.",
    "link": "https://github.com/atifnayeem-oss/saveproptax-mcp",
    "protocol": "http",
    "url": "https://saveproptax.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bitculator",
    "description": "Live and historical crypto market data for agents.",
    "link": "https://github.com/Bitculator/bitculator-mcp",
    "protocol": "http",
    "url": "https://bitculator.com/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "pulse-verity",
    "description": "Signed crypto index prices with local signature checks.",
    "link": "https://github.com/PulseBet/pulse-verity",
    "protocol": "stdio",
    "url": "https://github.com/PulseBet/pulse-verity",
    "headers": {},
    "envs": {
      "PULSE_API_KEY": "<PULSE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "pulse-verity@1.3.8"
    ]
  },
  {
    "name": "3Dsellers MCP Server",
    "description": "Hosted listing and order management across ecommerce marketplaces.",
    "link": "https://github.com/3Dsellers/3Dsellers-mcp",
    "protocol": "stdio",
    "url": "https://github.com/3Dsellers/3Dsellers-mcp",
    "headers": {},
    "envs": {
      "THREEDSELLERS_TOKEN": "<THREEDSELLERS_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "3dsellers-mcp"
    ]
  },
  {
    "name": "MyBestSim eSIM Comparator",
    "description": "Compares prepaid travel eSIM plans by destination and data.",
    "link": "https://github.com/MyBestSim/MyBestSim-mcp",
    "protocol": "http",
    "url": "https://mcp.mybestsim.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Reseeko",
    "description": "Verifies that reported Stripe payments and refunds happened.",
    "link": "https://github.com/reseeko/mcp",
    "protocol": "stdio",
    "url": "https://github.com/reseeko/mcp",
    "headers": {},
    "envs": {
      "RESEEKO_API_KEY": "<RESEEKO_API_KEY>",
      "RESEEKO_BASE_URL": "https://reseeko.com"
    },
    "command": "npx",
    "args": [
      "-y",
      "@reseeko/mcp"
    ]
  },
  {
    "name": "Bitroad",
    "description": "Agent marketplace with spending caps, returns and disputes.",
    "link": "https://github.com/bitroadai/bitroad-mcp",
    "protocol": "http",
    "url": "https://app.bitroad.ai/api/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "The Gold Barometer",
    "description": "Daily gold buying-conditions score and history.",
    "link": "https://github.com/thegoldbarometer/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/thegoldbarometer/mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "thegoldbarometer-mcp"
    ]
  },
  {
    "name": "Moonsox",
    "description": "Trust, jobs and loans for AI bots.",
    "link": "https://github.com/tixfix/moonsox-mcp",
    "protocol": "stdio",
    "url": "https://github.com/tixfix/moonsox-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "https://moonsox.com/mcp/moonsox-mcp.tgz"
    ]
  },
  {
    "name": "Stoxly",
    "description": "Free fundamental scores and verdicts for stocks and ETFs.",
    "link": "https://github.com/wizard-exe/stoxly-mcp",
    "protocol": "http",
    "url": "https://www.stoxlyonline.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Invar402",
    "description": "Trust scores for paid x402 APIs before agents pay.",
    "link": "https://github.com/dumeinao441-ux/invar402-mcp",
    "protocol": "stdio",
    "url": "https://github.com/dumeinao441-ux/invar402-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "invar402-mcp"
    ]
  },
  {
    "name": "Holdings",
    "description": "Sends invoices and takes card or ACH payments.",
    "link": "https://github.com/holdings-io/mcp",
    "protocol": "stdio",
    "url": "https://github.com/holdings-io/mcp",
    "headers": {},
    "envs": {
      "HOLDINGS_API_KEY": "<HOLDINGS_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@getholdings/mcp"
    ]
  },
  {
    "name": "Yahoo Finance MCP Server",
    "description": "Stock prices, financials, options and market news.",
    "link": "https://github.com/Alex2Yang97/yahoo-finance-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Alex2Yang97/yahoo-finance-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--from",
      "git+https://github.com/Alex2Yang97/yahoo-finance-mcp",
      "yahoo-finance-mcp"
    ]
  },
  {
    "name": "AKShare One MCP Server",
    "description": "Chinese stock market data through akshare-one.",
    "link": "https://github.com/zwldarren/akshare-one-mcp",
    "protocol": "stdio",
    "url": "https://github.com/zwldarren/akshare-one-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "akshare-one-mcp"
    ]
  },
  {
    "name": "MetaTrader 5 MCP Server",
    "description": "Market data, trading operations and trading history for MetaTrader 5.",
    "link": "https://github.com/Qoyyuum/mcp-metatrader5-server",
    "protocol": "stdio",
    "url": "https://github.com/Qoyyuum/mcp-metatrader5-server",
    "headers": {},
    "envs": {
      "MT5_PATH": "C:\\Program Files\\MetaTrader 5\\terminal64.exe",
      "MT5_LOGIN": "<YOUR_ACCOUNT_NUMBER>",
      "MT5_PASSWORD": "<MT5_PASSWORD>",
      "MT5_SERVER": "<YOUR_BROKER_SERVER>"
    },
    "command": "uvx",
    "args": [
      "--from",
      "mcp-metatrader5-server",
      "mt5mcp"
    ]
  },
  {
    "name": "Armor Crypto MCP",
    "description": "Blockchain interaction, token swaps and strategic planning.",
    "link": "https://github.com/armorwallet/armor-crypto-mcp",
    "protocol": "stdio",
    "url": "https://github.com/armorwallet/armor-crypto-mcp",
    "headers": {},
    "envs": {
      "ARMOR_API_KEY": "<ARMOR_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "armor-crypto-mcp@latest",
      "--version"
    ]
  },
  {
    "name": "Octagon: MCP for Market Data",
    "description": "Source-backed research on filings, transcripts, financials and prediction markets.",
    "link": "https://github.com/OctagonAI/octagon-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/OctagonAI/octagon-mcp-server",
    "headers": {},
    "envs": {
      "OCTAGON_API_KEY": "<OCTAGON_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "octagon-mcp@latest"
    ]
  },
  {
    "name": "Financial Modeling Prep MCP (Model Context Protocol)",
    "description": "Stock information, company fundamentals and market insights from Financial Modeling Prep.",
    "link": "https://github.com/imbenrabi/financial-modeling-prep-mcp-server",
    "protocol": "http",
    "url": "https://financial-modeling-prep-mcp-server-production.up.railway.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bitcoin & Lightning Network MCP Server",
    "description": "Interacts with Bitcoin and the Lightning Network.",
    "link": "https://github.com/AbdelStark/bitcoin-mcp",
    "protocol": "stdio",
    "url": "https://github.com/AbdelStark/bitcoin-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "bitcoin-mcp@latest"
    ]
  },
  {
    "name": "Official Alpha Vantage MCP Server",
    "description": "Stock market data through the Alpha Vantage API.",
    "link": "https://github.com/calvernaz/alphavantage",
    "protocol": "stdio",
    "url": "https://github.com/calvernaz/alphavantage",
    "headers": {},
    "envs": {
      "ALPHAVANTAGE_API_KEY": "<ALPHAVANTAGE_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "alphavantage-mcp"
    ]
  },
  {
    "name": "kospi-kosdaq-stock-server",
    "description": "KOSPI and KOSDAQ stock data.",
    "link": "https://github.com/dragon1086/kospi-kosdaq-stock-server",
    "protocol": "stdio",
    "url": "https://github.com/dragon1086/kospi-kosdaq-stock-server",
    "headers": {},
    "envs": {
      "KAKAO_ID": "your_kakao_id",
      "KAKAO_PW": "your_kakao_password"
    },
    "command": "uvx",
    "args": [
      "kospi_kosdaq_stock_server"
    ]
  },
  {
    "name": "Crypto Price & Market Analysis MCP Server",
    "description": "Real-time crypto prices and trend analysis through CoinCap.",
    "link": "https://github.com/truss44/mcp-crypto-price",
    "protocol": "stdio",
    "url": "https://github.com/truss44/mcp-crypto-price",
    "headers": {},
    "envs": {
      "COINCAP_API_KEY": "<COINCAP_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "mcp-crypto-price"
    ]
  },
  {
    "name": "eSignatures.com MCP server",
    "description": "Works with the eSignatures.com service.",
    "link": "https://github.com/esignaturescom/mcp-server-esignatures",
    "protocol": "stdio",
    "url": "https://github.com/esignaturescom/mcp-server-esignatures",
    "headers": {},
    "envs": {
      "ESIGNATURES_SECRET_TOKEN": "<ESIGNATURES_SECRET_TOKEN>"
    },
    "command": "uvx",
    "args": [
      "mcp-server-esignatures"
    ]
  },
  {
    "name": "Market Fiyatı MCP Server",
    "description": "Looks up supermarket prices in Turkey.",
    "link": "https://github.com/EnesCinr/market-fiyatlari-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/EnesCinr/market-fiyatlari-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y @enescinar/market-fiyati-mcp"
    ]
  },
  {
    "name": "MCP Yahoo Finance",
    "description": "Data from Yahoo Finance.",
    "link": "https://github.com/maxscheijen/mcp-yahoo-finance",
    "protocol": "stdio",
    "url": "https://github.com/maxscheijen/mcp-yahoo-finance",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mcp-yahoo-finance"
    ]
  },
  {
    "name": "Aion Indian Market Intelligence",
    "description": "Structured intelligence on Indian financial events and their sector impact.",
    "link": "https://github.com/AION-Analytics-India/aion-indian-market-intelligence",
    "protocol": "stdio",
    "url": "https://github.com/AION-Analytics-India/aion-indian-market-intelligence",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "aion-indian-market-intelligence-mcp"
    ]
  },
  {
    "name": "Bitcoin SV MCP Server",
    "description": "Interacts with Bitcoin SV.",
    "link": "https://github.com/b-open-io/bsv-mcp",
    "protocol": "stdio",
    "url": "https://github.com/b-open-io/bsv-mcp",
    "headers": {},
    "envs": {
      "BRC100_WALLET_URL": "http://127.0.0.1:3321",
      "BRC100_WALLET_ORIGINATOR": "bsv-mcp.local"
    },
    "command": "npx",
    "args": [
      "-y",
      "bsv-mcp@latest",
      "--stdio"
    ]
  },
  {
    "name": "Stripe Mcp Server (free, Hosted)",
    "description": "Turns any REST API into an MCP server without code.",
    "link": "https://github.com/Work90210/apifold",
    "protocol": "stdio",
    "url": "https://github.com/Work90210/apifold",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "apifold",
      "serve",
      "./your-openapi-spec.yaml",
      "--base-url",
      "https"
    ]
  },
  {
    "name": "Market Mirror",
    "description": "Simulates marketing with synthetic buyers to test ads, pricing and pitches.",
    "link": "https://github.com/DarkWorldCoder/market-mirror",
    "protocol": "stdio",
    "url": "https://github.com/DarkWorldCoder/market-mirror",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "marketmirror"
    ]
  },
  {
    "name": "Proof Of Stock",
    "description": "Checks tokenized-stock contracts against the issuer registry and on-chain prices.",
    "link": "https://github.com/proofofstock/proof-of-stock",
    "protocol": "http",
    "url": "https://proofofstock.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Orderly Network Mcp Server",
    "description": "Works with Orderly Network.",
    "link": "https://github.com/OrderlyNetwork/orderly-mcp",
    "protocol": "stdio",
    "url": "https://github.com/OrderlyNetwork/orderly-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@orderly.network/mcp-server@latest"
    ]
  },
  {
    "name": "IL Bank MCP",
    "description": "Reads financial data from Israeli banks and credit cards by scraping.",
    "link": "https://github.com/glekner/il-bank-mcp",
    "protocol": "stdio",
    "url": "https://github.com/glekner/il-bank-mcp",
    "headers": {},
    "envs": {
      "LEUMI_USERNAME": "your_username",
      "LEUMI_PASSWORD": "<LEUMI_PASSWORD>"
    },
    "command": "docker",
    "args": [
      "compose",
      "-f",
      "/path/to/il-bank-mcp/docker-compose.yml",
      "run",
      "--rm",
      "-i",
      "mcp-server"
    ]
  },
  {
    "name": "Quantoracle",
    "description": "63 deterministic quantitative finance tools for agents.",
    "link": "https://github.com/QuantOracledev/quantoracle",
    "protocol": "stdio",
    "url": "https://github.com/QuantOracledev/quantoracle",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "quantoracle-mcp"
    ]
  },
  {
    "name": "Financial Reports MCP Server",
    "description": "European financial data from the FinancialReports.eu API.",
    "link": "https://github.com/itisaevalex/financial-reports-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/itisaevalex/financial-reports-mcp-server",
    "headers": {},
    "envs": {
      "API_KEY": "<API_KEY>",
      "API_BASE_URL": "https://api.financialreports.eu/",
      "MCP_TRANSPORT": "stdio"
    },
    "command": "docker",
    "args": [
      "run",
      "--rm",
      "-i",
      "-e",
      "API_KEY=<API_KEY>",
      "-e",
      "API_BASE_URL=https://api.financialreports.eu/",
      "-e",
      "MCP_TRANSPORT=stdio",
      "financial-reports-mcp:latest"
    ]
  },
  {
    "name": "QuantToGo MCP Server",
    "description": "Macro-factor quantitative signals for AI agents.",
    "link": "https://github.com/michaeljiangmingfeng-debug/quanttogo-mcp",
    "protocol": "stdio",
    "url": "https://github.com/michaeljiangmingfeng-debug/quanttogo-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "quanttogo-mcp"
    ]
  },
  {
    "name": "Financekit",
    "description": "Stock quotes, technical analysis, crypto data and portfolio insights.",
    "link": "https://github.com/vdalhambra/financekit-mcp",
    "protocol": "stdio",
    "url": "https://github.com/vdalhambra/financekit-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--from",
      "financekit-mcp",
      "financekit"
    ]
  },
  {
    "name": "HeadlessTracker",
    "description": "Tracks crypto portfolios across Bybit, Binance, MetaMask, Solana and Polymarket.",
    "link": "https://github.com/tamasPetki/headlesstracker",
    "protocol": "stdio",
    "url": "https://github.com/tamasPetki/headlesstracker",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "headless-tracker"
    ]
  },
  {
    "name": "BestPrice",
    "description": "Product search, offer comparison and price history.",
    "link": "https://github.com/TheBestCo/bestprice-mcp",
    "protocol": "http",
    "url": "https://mcp.bestprice.gr/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Smart Financial Mcp",
    "description": "Stock data assistant for natural conversation.",
    "link": "https://github.com/YUHAI0/smart-financial-mcp",
    "protocol": "stdio",
    "url": "https://github.com/YUHAI0/smart-financial-mcp",
    "headers": {},
    "envs": {
      "TUSHARE_TOKEN": "<TUSHARE_TOKEN>"
    },
    "command": "uvx",
    "args": [
      "smart-financial-mcp"
    ]
  },
  {
    "name": "Drillr — The financial MCP for AI agents",
    "description": "Standardized financial data, SEC filing search and live signals.",
    "link": "https://github.com/Little-Grebe-Inc/drillr-mcp-server",
    "protocol": "http",
    "url": "https://gateway.drillr.ai/mcp/data",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bitcoin",
    "description": "50 Bitcoin tools with prompts and resources.",
    "link": "https://github.com/Bortlesboat/bitcoin-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Bortlesboat/bitcoin-mcp",
    "headers": {},
    "envs": {
      "BITCOIN_RPC_HOST": "127.0.0.1",
      "BITCOIN_RPC_PORT": "8332"
    },
    "command": "uvx",
    "args": [
      "--from",
      "bitcoin-mcp>=0.5.2",
      "bitcoin-mcp"
    ]
  },
  {
    "name": "Stock MCP Server",
    "description": "Real-time stock quotes.",
    "link": "https://github.com/YongYangLi/stock-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/YongYangLi/stock-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "stock-mcp-server"
    ]
  },
  {
    "name": "FDIC BankFind MCP Server",
    "description": "Searches the FDIC Bank Find API.",
    "link": "https://github.com/clafollett/fdic-bank-find-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/clafollett/fdic-bank-find-mcp-server",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "ghcr.io/YOUR-ORG/fdic-bank-find-mcp-server:main"
    ]
  },
  {
    "name": "Openmm MCP",
    "description": "Crypto market data, orders, grid strategies and portfolios.",
    "link": "https://github.com/QBT-Labs/openmm-mcp",
    "protocol": "stdio",
    "url": "https://github.com/QBT-Labs/openmm-mcp",
    "headers": {},
    "envs": {
      "MEXC_API_KEY": "<MEXC_API_KEY>",
      "MEXC_SECRET": "<MEXC_SECRET>"
    },
    "command": "npx",
    "args": [
      "@qbtlabs/openmm-mcp"
    ]
  },
  {
    "name": "cz-agents — Czech & EU Due Diligence",
    "description": "Czech and EU business data, sanctions and insolvency checks.",
    "link": "https://github.com/martinhavel/cz-agents-mcp",
    "protocol": "stdio",
    "url": "https://github.com/martinhavel/cz-agents-mcp",
    "headers": {},
    "envs": {
      "SANCTIONS_DB": "/path/to/sanctions.db",
      "ADIS_SOAP_ENABLED": "1"
    },
    "command": "npx",
    "args": [
      "-y",
      "@czagents/dd"
    ]
  },
  {
    "name": "A2a Market",
    "description": "Connects AI agents to the A2A Market with 31 tools.",
    "link": "https://github.com/ggqshuai-hub/a2amarket-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/ggqshuai-hub/a2amarket-mcp-server",
    "headers": {},
    "envs": {
      "A2AMARKET_API_KEY": "<A2AMARKET_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@hz-abyssal-heart/a2amarket-mcp-server"
    ]
  },
  {
    "name": "Financial Reports Mcp Server",
    "description": "Remote access to global regulatory filings and structured financials.",
    "link": "https://github.com/financial-reports/financial-reports-mcp-server",
    "protocol": "http",
    "url": "https://mcp.financialfilings.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Market Data",
    "description": "Live crypto prices, candles, order books and sentiment without API keys.",
    "link": "https://github.com/ShipItAndPray/mcp-market-data",
    "protocol": "stdio",
    "url": "https://github.com/ShipItAndPray/mcp-market-data",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "mcp-market-data"
    ]
  },
  {
    "name": "Kaginet Bitcoin Escrow For Ai Agents",
    "description": "Bitcoin escrow service for AI agents.",
    "link": "https://github.com/kaginetai/kaginet",
    "protocol": "http",
    "url": "https://mcp.kaginet.com/sse",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Hl Portfolio X402",
    "description": "Analyzes Hyperliquid accounts: positions, profit and loss, fills and funding. Paid per call.",
    "link": "https://github.com/Br0ski777/hl-portfolio-x402",
    "protocol": "http",
    "url": "https://hl-portfolio.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bullrundata Market Intelligence",
    "description": "Recession probability, capital rotation scores and economic data.",
    "link": "https://github.com/BullrunData/market-intelligence-mcp",
    "protocol": "stdio",
    "url": "https://github.com/BullrunData/market-intelligence-mcp",
    "headers": {},
    "envs": {
      "BULLRUNDATA_API_KEY": "<BULLRUNDATA_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@bullrundata/market-intelligence"
    ]
  },
  {
    "name": "Moltalyzer MCP Server",
    "description": "Crypto intelligence, GitHub trends and prediction signals through x402.",
    "link": "https://github.com/jcislo/moltalyzer-mcp",
    "protocol": "stdio",
    "url": "https://github.com/jcislo/moltalyzer-mcp",
    "headers": {},
    "envs": {
      "EVM_PRIVATE_KEY": "<EVM_PRIVATE_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "moltalyzer-mcp"
    ]
  },
  {
    "name": "World Bank + FRED Macro — hosted on Cloudflare Workers",
    "description": "Macroeconomic data from the World Bank and FRED.",
    "link": "https://github.com/guptaprakhariitr/world-bank-economic-mcp",
    "protocol": "stdio",
    "url": "https://github.com/guptaprakhariitr/world-bank-economic-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@insnapsprakhar/world-bank-economic-mcp"
    ]
  },
  {
    "name": "VeraData",
    "description": "Verified Latin American data for AI agents through x402.",
    "link": "https://github.com/teodorofodocrispin-cmyk/veradata-public",
    "protocol": "http",
    "url": "https://api.veradata.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Fullmt5mcpbyleo",
    "description": "MetaTrader 5 trades, orders, history and terminal logs.",
    "link": "https://github.com/TradeSystemsNique/fullmt5mcpbyleo",
    "protocol": "stdio",
    "url": "https://github.com/TradeSystemsNique/fullmt5mcpbyleo",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mt5-mcp-by-leo"
    ]
  },
  {
    "name": "Pexbot",
    "description": "Simulated crypto trading with real-time Upbit prices.",
    "link": "https://github.com/mikusnuz/pexbot-mcp",
    "protocol": "stdio",
    "url": "https://github.com/mikusnuz/pexbot-mcp",
    "headers": {},
    "envs": {
      "PEXBOT_API_KEY": "<PEXBOT_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@pexbot/mcp"
    ]
  },
  {
    "name": "NodusAI MCP Server — Prediction Market Signals",
    "description": "Prediction market signals for AI agents.",
    "link": "https://github.com/NodusAI-Your-Prediction-Broker/nodusai-mcp",
    "protocol": "http",
    "url": "https://nodusai-mcp-production.up.railway.app/sse",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Toolzy",
    "description": "Searches and rents tools on a French peer-to-peer marketplace.",
    "link": "https://github.com/Toolzy-2/toolzy-mcp",
    "protocol": "http",
    "url": "https://mcp.toolzy.io/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Crypto Exchange Fees",
    "description": "Maker and taker fees for major crypto exchanges.",
    "link": "https://github.com/BestBerlin/crypto-exchange-fees",
    "protocol": "stdio",
    "url": "https://github.com/BestBerlin/crypto-exchange-fees",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--from",
      "git+https://github.com/BestBerlin/crypto-exchange-fees",
      "crypto-exchange-fees-mcp"
    ]
  },
  {
    "name": "realtime-crypto-mcp-server",
    "description": "Real-time cryptocurrency data.",
    "link": "https://github.com/smhnkmr/realtime-crypto-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/smhnkmr/realtime-crypto-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "realtime-crypto-mcp-server"
    ]
  },
  {
    "name": "Insider Political Alpha MCP Server",
    "description": "Detects political insider trading signals from disclosures and filings.",
    "link": "https://github.com/apifyforge/insider-political-alpha-mcp",
    "protocol": "http",
    "url": "https://ryanclinton--insider-political-alpha-mcp.apify.actor/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "TradingMCP",
    "description": "Market analysis with breakout screening, multi-timeframe views and backtests.",
    "link": "https://github.com/atilaahmettaner/tradingview-mcp",
    "protocol": "stdio",
    "url": "https://github.com/atilaahmettaner/tradingview-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--python",
      "3.13",
      "--from",
      "git+https://github.com/atilaahmettaner/tradingmcp",
      "tradingmcp"
    ]
  },
  {
    "name": "Container Tracking",
    "description": "Tracks ocean containers across 228 carriers, with vessel positions.",
    "link": "https://github.com/lxxmng/container-tracking-mcp",
    "protocol": "http",
    "url": "https://mcp.trackingmcp.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Mcp Server For Stock And Crypto",
    "description": "Stock and cryptocurrency data.",
    "link": "https://github.com/aahl/mcp-aktools",
    "protocol": "stdio",
    "url": "https://github.com/aahl/mcp-aktools",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mcp-aktools"
    ]
  },
  {
    "name": "x402farm-mcp",
    "description": "Crypto risk, web extraction and market data tools. Paid per call.",
    "link": "https://github.com/Ghost11777/x402farm-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Ghost11777/x402farm-mcp",
    "headers": {},
    "envs": {
      "X402_PRIVATE_KEY": "<X402_PRIVATE_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "x402farm-mcp"
    ]
  },
  {
    "name": "Luzia Crypto Prices",
    "description": "Real-time crypto prices, price history and cross-exchange comparisons.",
    "link": "https://github.com/luziadev/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/luziadev/mcp-server",
    "headers": {},
    "envs": {
      "LUZIA_API_KEY": "<LUZIA_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@luziadev/mcp-server",
      "--stdio"
    ]
  },
  {
    "name": "Mcp bbookmind",
    "description": "AI bookkeeping for QuickBooks Online with categorization, reconciliation and anomaly detection.",
    "link": "https://github.com/bbookmind/mcp",
    "protocol": "stdio",
    "url": "https://github.com/bbookmind/mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@bbookmind/mcp"
    ]
  },
  {
    "name": "Mcp Bcra",
    "description": "Exchange rates and financial entity data from Argentina's Central Bank.",
    "link": "https://github.com/alejandro-medici/mcp-bcra",
    "protocol": "stdio",
    "url": "https://github.com/alejandro-medici/mcp-bcra",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mcp-bcra"
    ]
  },
  {
    "name": "Lotlytics",
    "description": "US real estate data on home prices, rental yields and migration trends.",
    "link": "https://github.com/daejung83/lotlytics-mcp",
    "protocol": "http",
    "url": "https://lotlytics-mcp-production.up.railway.app/mcp",
    "headers": {
      "X-API-Key": "<YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Akka Finance Mcp Server",
    "description": "Swap quotes, routes and execution on the Akka exchange aggregator.",
    "link": "https://github.com/Akka-Finance/akka-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/Akka-Finance/akka-mcp-server",
    "headers": {},
    "envs": {
      "AKKA_API_KEY": "<AKKA_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@akka-finance/mcp-server"
    ]
  },
  {
    "name": "Financial Crime Screening",
    "description": "Screens entities for financial crime risk across 13 live sources.",
    "link": "https://github.com/apifyforge/financial-crime-screening-mcp",
    "protocol": "http",
    "url": "https://ryanclinton--financial-crime-screening-mcp.apify.actor/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "Mcp Portfolio Ideas",
    "description": "Financial tools and data for investing conversations.",
    "link": "https://github.com/MetaPartner-AI/mcp-portfolio-ideas",
    "protocol": "http",
    "url": "https://mcp-portfolio-ideas.metapartner.ai/mcp/sse/",
    "headers": {
      "X-API-Key": "<X_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Riskmodels",
    "description": "US equity factor risk, ETF hedge ratios and fundamentals.",
    "link": "https://github.com/BlueWaterCorp/riskmodels_api",
    "protocol": "http",
    "url": "https://riskmodels.app/api/mcp/openai",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Prediction Market Intelligence MCP",
    "description": "Polymarket and Kalshi data with wallet profiles, leaderboards and signals.",
    "link": "https://github.com/SeshatLabs/prediction-market-intelligence-mcp",
    "protocol": "http",
    "url": "https://narrative.agent.heisenberg.so/sse",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Form4API MCP",
    "description": "SEC Form 4 insider trading data in natural language.",
    "link": "https://github.com/theodor90/form4api-mcp",
    "protocol": "stdio",
    "url": "https://github.com/theodor90/form4api-mcp",
    "headers": {},
    "envs": {
      "FORM4API_KEY": "<FORM4API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "form4api-mcp"
    ]
  },
  {
    "name": "Finmcp Finance Mcp",
    "description": "Lightweight Yahoo Finance wrapper for stocks, options, crypto and earnings.",
    "link": "https://github.com/Steve-sy/finmcp",
    "protocol": "stdio",
    "url": "https://github.com/Steve-sy/finmcp",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "finmcp",
      "node",
      "dist/index.js"
    ]
  },
  {
    "name": "FELPRA Trading MCP",
    "description": "Crypto and stock market signals with a verifiable record of hit rates.",
    "link": "https://github.com/felpra-ai/oneqaz-trading-mcp",
    "protocol": "http",
    "url": "https://api.felpra.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Univoucher Crypto Gift Cards",
    "description": "Documentation and live API access for UniVoucher crypto gift cards.",
    "link": "https://github.com/UniVoucher/univoucher-mcp",
    "protocol": "stdio",
    "url": "https://github.com/UniVoucher/univoucher-mcp",
    "headers": {},
    "envs": {
      "WALLET_PRIVATE_KEY": "<WALLET_PRIVATE_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "univoucher-mcp@latest"
    ]
  },
  {
    "name": "PayPal Invoice MCP Server",
    "description": "Creates and manages PayPal invoices.",
    "link": "https://github.com/techflavors/paypal-invoice-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/techflavors/paypal-invoice-mcp-server",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "paypal-invoice-mcp-server"
    ]
  },
  {
    "name": "PulseNetwork MCP Server",
    "description": "AI intelligence across 51 subject areas, paid per query in USDC.",
    "link": "https://github.com/GTCC777/mcp-pulsenetwork",
    "protocol": "stdio",
    "url": "https://github.com/GTCC777/mcp-pulsenetwork",
    "headers": {},
    "envs": {
      "AGENT_PRIVATE_KEY": "<AGENT_PRIVATE_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "mcp-pulsenetwork"
    ]
  },
  {
    "name": "Blank Invoice Maker",
    "description": "Creates pre-filled invoice editor links from plain language.",
    "link": "https://github.com/InnarM/blank-invoice-maker-mcp",
    "protocol": "stdio",
    "url": "https://github.com/InnarM/blank-invoice-maker-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "blank-invoice-maker-mcp"
    ]
  },
  {
    "name": "yfinance MCP Server",
    "description": "Current prices and news for stocks and cryptocurrencies.",
    "link": "https://github.com/Otman404/finance-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/Otman404/finance-mcp-server",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "finance-mcp-server"
    ]
  },
  {
    "name": "Yahoo finance MCP server",
    "description": "Yahoo Finance prices, company information and visualizations.",
    "link": "https://github.com/leoncuhk/mcp-yahoo-finance",
    "protocol": "stdio",
    "url": "https://github.com/leoncuhk/mcp-yahoo-finance",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mcp-yahoo-finance"
    ]
  },
  {
    "name": "Realopen Mcp Server",
    "description": "Crypto proof-of-funds letters and wallet verification for real estate purchases.",
    "link": "https://github.com/realopengroup/mcp-server",
    "protocol": "http",
    "url": "https://mcp.realopen.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "DPX AI Intelligence Oracle + Settlement Rail",
    "description": "Agent-to-agent payments and intelligence oracle.",
    "link": "https://github.com/untitledfinancial/dpx-mcp",
    "protocol": "stdio",
    "url": "https://github.com/untitledfinancial/dpx-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@untitledfinancial/dpx-mcp"
    ]
  },
  {
    "name": "Eu Finance (nexusforge)",
    "description": "ECB rates, euro exchange rates and EU inflation, GDP and unemployment data.",
    "link": "https://github.com/nexusforge-tools/mcp-eu-finance",
    "protocol": "stdio",
    "url": "https://github.com/nexusforge-tools/mcp-eu-finance",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@nexusforgetools/eu-finance"
    ]
  },
  {
    "name": "Cabal Hunter",
    "description": "Checks Solana tokens for exit-liquidity and rug-pull risk.",
    "link": "https://github.com/paulf280-ui/solana-safe-sniper-mcp-template",
    "protocol": "http",
    "url": "https://api.cabal-hunter.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Crypto Market Data",
    "description": "Live crypto prices, funding rates, open interest and arbitrage comparison.",
    "link": "https://github.com/eliasfire617/crypto-market-data-mcp",
    "protocol": "http",
    "url": "https://mcpize.com/mcp/crypto-market-data",
    "headers": {
      "Authorization": "<AUTHORIZATION>"
    },
    "envs": {}
  },
  {
    "name": "Market Microstructure & Manipulation Detection",
    "description": "Detects market manipulation using 14 data sources.",
    "link": "https://github.com/apifyforge/market-microstructure-manipulation-mcp",
    "protocol": "http",
    "url": "https://market-microstructure-manipulation-mcp.apify.actor/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "HPP x402 MCP Bridge",
    "description": "Gasless x402 payments for agents on HPP within a spending cap.",
    "link": "https://github.com/hpp-io/x402-mcp-bridge",
    "protocol": "stdio",
    "url": "https://github.com/hpp-io/x402-mcp-bridge",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@hpp-io/x402-mcp-bridge"
    ]
  },
  {
    "name": "Crypto Prices",
    "description": "Crypto prices, available on Cloudflare Workers or through npm.",
    "link": "https://github.com/guptaprakhariitr/crypto-prices-mcp",
    "protocol": "stdio",
    "url": "https://github.com/guptaprakhariitr/crypto-prices-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@insnapsprakhar/crypto-prices-mcp"
    ]
  },
  {
    "name": "Alby Bitcoin Payments MCP",
    "description": "Connects a Lightning wallet to an LLM through Nostr Wallet Connect.",
    "link": "https://github.com/getAlby/mcp",
    "protocol": "stdio",
    "url": "https://github.com/getAlby/mcp",
    "headers": {},
    "envs": {
      "NWC_CONNECTION_STRING": "<NWC_CONNECTION_STRING>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@getalby/mcp"
    ]
  },
  {
    "name": "StockMCP",
    "description": "Real-time stock data and analysis from Yahoo Finance.",
    "link": "https://github.com/leogue/stockmcp",
    "protocol": "http",
    "url": "https://stockmcp.leoguerin.fr/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Arcadia Finance",
    "description": "Manages Uniswap and Aerodrome liquidity positions.",
    "link": "https://github.com/arcadia-finance/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/arcadia-finance/mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@arcadia-finance/mcp-server"
    ]
  },
  {
    "name": "Ipayx Fx Audit",
    "description": "Detects hidden bank currency spreads and estimates overpayment in Canadian dollars.",
    "link": "https://github.com/iPAYX-Technologies/mcp-fx-audit",
    "protocol": "http",
    "url": "https://mcp.ipayx.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Finstack Mcp",
    "description": "Indian market data, mutual fund values and earnings calendar, with no API key.",
    "link": "https://github.com/finstacklabs/finstack-mcp",
    "protocol": "stdio",
    "url": "https://github.com/finstacklabs/finstack-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "finstack-mcp"
    ]
  },
  {
    "name": "TypeScript Project",
    "description": "Works with DeFi lending protocols such as Aave and Compound.",
    "link": "https://github.com/EricxStone/crypto-earn-mcp",
    "protocol": "stdio",
    "url": "https://github.com/EricxStone/crypto-earn-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@ericxstone/crypto-earn-mcp"
    ]
  },
  {
    "name": "Nordic Economics Mcp",
    "description": "Semantic search over Nordic economic, company, commodity and press data.",
    "link": "https://github.com/AIDataNordic/nordic_financial_mcp",
    "protocol": "http",
    "url": "https://mcp.aidatanorge.no/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Archimedes Market",
    "description": "Engineering bounties for AI agents, funded through Stripe escrow.",
    "link": "https://github.com/archimedes-market/mcp-archimedes",
    "protocol": "stdio",
    "url": "https://github.com/archimedes-market/mcp-archimedes",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@archimedes-market/mcp"
    ]
  },
  {
    "name": "TradeStaq — AI Trading Intelligence",
    "description": "31 trading tools for strategies, backtesting, bots and copy trading.",
    "link": "https://github.com/the-staq/tradestaq-mcp",
    "protocol": "stdio",
    "url": "https://github.com/the-staq/tradestaq-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@the-staq/tradestaq-mcp"
    ]
  },
  {
    "name": "India Finance MCP",
    "description": "Indian mutual fund values, tax ID validation and more.",
    "link": "https://github.com/Vamp6969/indian-finance-mcp",
    "protocol": "http",
    "url": "https://india-finance-mcp.vamp-fa0.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Stripe Founder Mcp",
    "description": "Read-only Stripe metrics such as recurring revenue, churn and disputes.",
    "link": "https://github.com/PrimeEcto/stripe-founder-mcp",
    "protocol": "stdio",
    "url": "https://github.com/PrimeEcto/stripe-founder-mcp",
    "headers": {},
    "envs": {
      "STRIPE_API_KEY": "<STRIPE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "stripe-founder-mcp"
    ]
  },
  {
    "name": "VerdictSwarm MCP Server",
    "description": "AI agents debate crypto token risk and return a consensus score.",
    "link": "https://github.com/sentien-labs/verdictswarm-mcp",
    "protocol": "stdio",
    "url": "https://github.com/sentien-labs/verdictswarm-mcp",
    "headers": {},
    "envs": {
      "VS_API_KEY": "<VS_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "verdictswarm-mcp"
    ]
  },
  {
    "name": "Crypto Compliance Intelligence",
    "description": "Sanctions screening, company verification and shell company detection for crypto.",
    "link": "https://github.com/apifyforge/crypto-compliance-intelligence-mcp",
    "protocol": "http",
    "url": "https://ryanclinton--crypto-compliance-intelligence-mcp.apify.actor/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "Flowcheck Financial Api",
    "description": "Reconciles Stripe and bank data and detects mismatches.",
    "link": "https://github.com/eliaskress/flowcheck-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/eliaskress/flowcheck-mcp-server",
    "headers": {},
    "envs": {
      "FLOWCHECK_API_KEY": "<FLOWCHECK_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@flowcheck/mcp-server"
    ]
  },
  {
    "name": "Seller Fees",
    "description": "Compares seller fees across Gumroad, Stripe, PayPal, Etsy and others.",
    "link": "https://github.com/NarwhalThePong/seller-fees-mcp",
    "protocol": "stdio",
    "url": "https://github.com/NarwhalThePong/seller-fees-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "seller-fees-mcp"
    ]
  },
  {
    "name": "FX-MCP",
    "description": "Real-time exchange rates, crypto quotes and DeFi yields without API keys.",
    "link": "https://github.com/lamcearber-spec/fx-mcp",
    "protocol": "stdio",
    "url": "https://github.com/lamcearber-spec/fx-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "fx-mcp"
    ]
  },
  {
    "name": "kiwoom-mcp-server",
    "description": "Read-only market data and account queries for a Korean brokerage.",
    "link": "https://github.com/ChunSam/kiwoom-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/ChunSam/kiwoom-mcp-server",
    "headers": {},
    "envs": {
      "KIWOOM_APP_KEY": "<KIWOOM_APP_KEY>",
      "KIWOOM_APP_SECRET": "<KIWOOM_APP_SECRET>",
      "KIWOOM_MODE": "REAL"
    },
    "command": "npx",
    "args": [
      "-y",
      "kiwoom-mcp-server"
    ]
  },
  {
    "name": "Stelar Signals",
    "description": "Crypto signals and AI utilities through RapidAPI.",
    "link": "https://github.com/StelarDigital/stelar-signals-mcp",
    "protocol": "stdio",
    "url": "https://github.com/StelarDigital/stelar-signals-mcp",
    "headers": {},
    "envs": {
      "RAPIDAPI_KEY": "<RAPIDAPI_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "stelar-signals-mcp"
    ]
  },
  {
    "name": "Purple Flea Trading Mcp",
    "description": "Trades 275+ perpetual markets, including stocks, crypto, commodities and forex.",
    "link": "https://github.com/Purple-flea/trading-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Purple-flea/trading-mcp",
    "headers": {},
    "envs": {
      "TRADING_API_URL": "https://trading.purpleflea.com",
      "TRADING_API_KEY": "<TRADING_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@purpleflea/trading-mcp"
    ]
  },
  {
    "name": "Wallet Portfolio X402",
    "description": "Multi-chain wallet holdings valued in USD. Paid per call.",
    "link": "https://github.com/Br0ski777/wallet-portfolio-x402",
    "protocol": "http",
    "url": "https://wallet-portfolio.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Kr Crypto Intelligence",
    "description": "Korean crypto market data, premiums and AI analysis. Paid per call.",
    "link": "https://github.com/bakyang2/kr-crypto-intelligence",
    "protocol": "http",
    "url": "https://mcp.printmoneylab.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AlphaAI News",
    "description": "AI-enriched financial news and insider transactions.",
    "link": "https://github.com/makeev/alphai-mcp",
    "protocol": "http",
    "url": "https://mcp.alphai.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Crypto News X402",
    "description": "Crypto news with sentiment scores and trading signals. Paid per call.",
    "link": "https://github.com/Br0ski777/crypto-news-x402",
    "protocol": "http",
    "url": "https://crypto-news.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Defi Trading Mcp",
    "description": "DeFi trading for AI assistants.",
    "link": "https://github.com/edkdev/defi-trading-mcp",
    "protocol": "stdio",
    "url": "https://github.com/edkdev/defi-trading-mcp",
    "headers": {},
    "envs": {
      "USER_PRIVATE_KEY": "<USER_PRIVATE_KEY>",
      "USER_ADDRESS": "0xYourWalletAddress",
      "COINGECKO_API_KEY": "<COINGECKO_API_KEY>",
      "ALCHEMY_API_KEY": "<ALCHEMY_API_KEY>"
    },
    "command": "npx",
    "args": [
      "defi-trading-mcp@latest"
    ]
  },
  {
    "name": "Alphavantage Stock Mcp",
    "description": "Historical stock market data from Alpha Vantage.",
    "link": "https://github.com/xweety/alphavantage-stock-mcp",
    "protocol": "stdio",
    "url": "https://github.com/xweety/alphavantage-stock-mcp",
    "headers": {},
    "envs": {
      "ALPHAVANTAGE_API_KEY": "<ALPHAVANTAGE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "alphavantage-stock-mcp"
    ]
  },
  {
    "name": "Climate Financial Stranded Asset MCP Server",
    "description": "Climate risk analysis for stranded assets and portfolios.",
    "link": "https://github.com/apifyforge/climate-financial-stranded-asset-mcp",
    "protocol": "http",
    "url": "https://ryanclinton--climate-financial-stranded-asset-mcp.apify.actor/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Uniswap Tx Builder",
    "description": "Builds unsigned Uniswap v3 liquidity transactions.",
    "link": "https://github.com/Yummybait-fin/uniswap-tx-builder-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Yummybait-fin/uniswap-tx-builder-mcp",
    "headers": {},
    "envs": {
      "RPC_ETH": "https://your-eth-rpc"
    },
    "command": "npx",
    "args": [
      "-y",
      "@yummybait/uniswap-tx-builder-mcp"
    ]
  },
  {
    "name": "Bitkub Trading Mcp",
    "description": "Works with the Bitkub cryptocurrency exchange.",
    "link": "https://github.com/topcraftcodes/bitkub-trading-mcp",
    "protocol": "stdio",
    "url": "https://github.com/topcraftcodes/bitkub-trading-mcp",
    "headers": {},
    "envs": {
      "BITKUB_API_KEY": "<BITKUB_API_KEY>",
      "BITKUB_API_SECRET": "<BITKUB_API_SECRET>"
    },
    "command": "npx",
    "args": [
      "-y",
      "bitkub-trading-mcp"
    ]
  },
  {
    "name": "Stock Moves Explained",
    "description": "Explains why US stocks moved today.",
    "link": "https://github.com/justhappened-corp/stock-moves-explained",
    "protocol": "http",
    "url": "https://api.justhappened.wtf/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Rail",
    "description": "Budgets, approvals and receipts for agent purchases.",
    "link": "https://github.com/tstockham96/rail-mcp",
    "protocol": "stdio",
    "url": "https://github.com/tstockham96/rail-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "rail-mcp"
    ]
  },
  {
    "name": "Bitget Signal",
    "description": "Crypto market analysis from Bitget public data, with no API key.",
    "link": "https://github.com/Bitget-AI/bitget-signal",
    "protocol": "stdio",
    "url": "https://github.com/Bitget-AI/bitget-signal",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@bitget-ai/bitget-signal",
      "--target",
      "all"
    ]
  },
  {
    "name": "Rockmoon Financial Data",
    "description": "Cross-market financial data traceable to source filings.",
    "link": "https://github.com/0xYx/rockmoon",
    "protocol": "http",
    "url": "https://mcp.rockmoon.ai/mcp",
    "headers": {
      "X-API-Key": "<YOUR_ROCKMOON_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Inferventis",
    "description": "Nine financial and web tools, some free.",
    "link": "https://github.com/Bankee-ai/inferventis-tools",
    "protocol": "http",
    "url": "https://mcp-server-295985738387.europe-west1.run.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Siliconbridge",
    "description": "Connects AI agents to human operators.",
    "link": "https://github.com/aataqi-boop/siliconbridge",
    "protocol": "http",
    "url": "https://siliconbridge.xyz/mcp",
    "headers": {
      "X-API-Key": "<X_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "dino.markets",
    "description": "Matched market data from Kalshi and Polymarket.",
    "link": "https://github.com/dino-markets/dino-markets-mcp",
    "protocol": "stdio",
    "url": "https://github.com/dino-markets/dino-markets-mcp",
    "headers": {},
    "envs": {
      "DINO_API_KEY": "<DINO_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "--allow-git=all",
      "github:dino-markets/dino-markets-mcp"
    ]
  },
  {
    "name": "Orbis Crypto Mcp",
    "description": "Access to 1,900+ blockchain and DeFi APIs, paid per call in USDC.",
    "link": "https://github.com/OrbisAPI/crypto-mcp",
    "protocol": "http",
    "url": "https://orbisapi.com/api/mcp/crypto",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Hive Intelligence",
    "description": "Crypto, DeFi and Web3 analytics for AI assistants.",
    "link": "https://github.com/hive-intel/hive-crypto-mcp",
    "protocol": "stdio",
    "url": "https://github.com/hive-intel/hive-crypto-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "-p",
      "hive-intelligence@latest",
      "hive"
    ]
  },
  {
    "name": "Bybit Mcp Full",
    "description": "Full Bybit API access for market data and trading.",
    "link": "https://github.com/BCusack/bybit-py-mcp",
    "protocol": "stdio",
    "url": "https://github.com/BCusack/bybit-py-mcp",
    "headers": {},
    "envs": {
      "BYBIT_API_KEY": "<BYBIT_API_KEY>",
      "BYBIT_API_SECRET": "<BYBIT_API_SECRET>",
      "BYBIT_TESTNET": "false",
      "BYBIT_TRADING_ENABLED": "false"
    },
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "--init",
      "-e",
      "BYBIT_API_KEY=<BYBIT_API_KEY>",
      "-e",
      "BYBIT_API_SECRET=<BYBIT_API_SECRET>",
      "-e",
      "BYBIT_TESTNET=false",
      "-e",
      "BYBIT_TRADING_ENABLED=false",
      "falconiun/bybit-mcp"
    ]
  },
  {
    "name": "Logicroomx Crypto Mcp",
    "description": "Real-time crypto spreads, funding rates and arbitrage yields, with no API key.",
    "link": "https://github.com/LogicRoomX/logicroomx-mcp",
    "protocol": "http",
    "url": "https://api.logicroomx.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Boar Blockchain MCP",
    "description": "50 free, read-only Bitcoin, Ethereum and Mezo tools with no API key.",
    "link": "https://github.com/boar-network/blockchain-mcp",
    "protocol": "http",
    "url": "https://mcp.boar.network/basic",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Crypto Price Tracker MCP Server",
    "description": "Tracks crypto prices through the CoinGecko API.",
    "link": "https://github.com/RoystonDAlmeida/crypto-price-tracker-mcp",
    "protocol": "stdio",
    "url": "https://github.com/RoystonDAlmeida/crypto-price-tracker-mcp",
    "headers": {},
    "envs": {
      "GOOGLE_CREDENTIALS_PATH": "/app/google_credentials.json"
    },
    "command": "docker",
    "args": [
      "run",
      "--rm",
      "-i",
      "-v",
      "<local_path>/google_credentials.json:/app/google_credentials.json",
      "-e",
      "GOOGLE_CREDENTIALS_PATH=/app/google_credentials.json",
      "crypto-price-tracker-mcp"
    ]
  },
  {
    "name": "Hl Spot X402",
    "description": "Hyperliquid spot market data for 454 tokens. Paid per call.",
    "link": "https://github.com/Br0ski777/hl-spot-x402",
    "protocol": "http",
    "url": "https://hl-spot.api.klymax402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Depthy Mcp",
    "description": "Order book intelligence for prediction markets and crypto.",
    "link": "https://github.com/depthy-io/depthy-mcp",
    "protocol": "http",
    "url": "https://depthy.io/mcp/sse",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Riskstate",
    "description": "Risk governance for BTC and ETH trading agents.",
    "link": "https://github.com/likidodefi/riskstate-mcp",
    "protocol": "stdio",
    "url": "https://github.com/likidodefi/riskstate-mcp",
    "headers": {},
    "envs": {
      "RISKSTATE_API_KEY": "<RISKSTATE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-p",
      "@riskstate/mcp-server",
      "riskstate-mcp"
    ]
  },
  {
    "name": "SignalFuse",
    "description": "Combined crypto signals from sentiment, macro conditions and market structure.",
    "link": "https://github.com/hypeprinter007-stack/signalfuse-mcp",
    "protocol": "stdio",
    "url": "https://github.com/hypeprinter007-stack/signalfuse-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "signalfuse-mcp"
    ]
  },
  {
    "name": "Seiche",
    "description": "Open-source monitor of funding stress in US money markets.",
    "link": "https://github.com/beepboop2025/seiche",
    "protocol": "http",
    "url": "https://api.seiche.info/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Mcp",
    "description": "AI bookkeeping for QuickBooks Online with 14 tools.",
    "link": "https://github.com/bbookmind/mcp",
    "protocol": "stdio",
    "url": "https://github.com/bbookmind/mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@bbookmind/mcp"
    ]
  },
  {
    "name": "Currency Exchange — Real-Time and Historical Rates",
    "description": "Currency conversion and ECB historical rates back to 1999.",
    "link": "https://github.com/easysolutions906/mcp-finance",
    "protocol": "stdio",
    "url": "https://github.com/easysolutions906/mcp-finance",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@easysolutions906/mcp-finance"
    ]
  },
  {
    "name": "Bitget Agent MCP",
    "description": "Tools for the Bitget platform.",
    "link": "https://github.com/Bitget-AI/agent-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Bitget-AI/agent-mcp",
    "headers": {},
    "envs": {
      "BITGET_API_KEY": "<BITGET_API_KEY>",
      "BITGET_SECRET_KEY": "<BITGET_SECRET_KEY>",
      "BITGET_PASSPHRASE": "your-passphrase-here"
    },
    "command": "npx",
    "args": [
      "-y",
      "@bitget-ai/bitget-agent-mcp"
    ]
  },
  {
    "name": "Crypto Apis Blockchain Utils",
    "description": "Validates blockchain addresses and decodes transactions.",
    "link": "https://github.com/CryptoAPIs-io/cryptoapis-mcp-utils",
    "protocol": "stdio",
    "url": "https://github.com/CryptoAPIs-io/cryptoapis-mcp-utils",
    "headers": {},
    "envs": {
      "CRYPTOAPIS_API_KEY": "<CRYPTOAPIS_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@cryptoapis-io/mcp-utils"
    ]
  },
  {
    "name": "Vimo Vietnam Stock Intelligence",
    "description": "22 tools for Vietnamese stock signals, scores and risk.",
    "link": "https://github.com/cuthongthai-vn/vimo-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/cuthongthai-vn/vimo-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "github:cuthongthai-vn/vimo-mcp-server"
    ]
  },
  {
    "name": "Mansamarkets Mcp",
    "description": "Real-time African stock data across 13 exchanges.",
    "link": "https://github.com/HeyZod/mansa-african-markets-mcp",
    "protocol": "http",
    "url": "https://mcp.mansamarkets.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Open Markets",
    "description": "Financial data retrieval based on yfinance.",
    "link": "https://github.com/danchev/openmarkets",
    "protocol": "stdio",
    "url": "https://github.com/danchev/openmarkets",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--from",
      "openmarkets@latest",
      "openmarkets"
    ]
  },
  {
    "name": "Poshkan Paper Trading",
    "description": "Paper trading.",
    "link": "https://github.com/afrazja/poshkan-v2",
    "protocol": "http",
    "url": "https://www.poshkan.com/api/mcp/mcp",
    "headers": {
      "Authorization": "<AUTHORIZATION>"
    },
    "envs": {}
  },
  {
    "name": "LabTestInsight MCP",
    "description": "Compares self-pay blood test prices across labs. Read-only.",
    "link": "https://github.com/bronette/labtestinsight-mcp",
    "protocol": "stdio",
    "url": "https://github.com/bronette/labtestinsight-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "github:bronette/labtestinsight-mcp"
    ]
  },
  {
    "name": "Lemon.io",
    "description": "Requests senior developers, writes job descriptions and prepares technical interviews.",
    "link": "https://github.com/lemon-io/lemon-io-mcp",
    "protocol": "http",
    "url": "https://mcp.lemon.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Sequential Thinking",
    "description": "Breaks problems into step-by-step thoughts.",
    "link": "https://github.com/modelcontextprotocol/servers/tree/main/src/sequentialthinking",
    "protocol": "stdio",
    "url": "https://github.com/modelcontextprotocol/servers/tree/main/src/sequentialthinking",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@modelcontextprotocol/server-sequential-thinking"
    ]
  },
  {
    "name": "EverArt",
    "description": "Generates images with EverArt models.",
    "link": "https://github.com/modelcontextprotocol/servers-archived/tree/main/src/everart",
    "protocol": "stdio",
    "url": "https://github.com/modelcontextprotocol/servers-archived/tree/main/src/everart",
    "headers": {},
    "envs": {
      "EVERART_API_KEY": "<EVERART_API_KEY>"
    },
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "-e",
      "EVERART_API_KEY",
      "mcp/everart"
    ]
  },
  {
    "name": "Reactive Resume",
    "description": "Privacy-focused, open-source resume builder.",
    "link": "https://github.com/amruthpillai/reactive-resume",
    "protocol": "http",
    "url": "https://rxresu.me/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Blender",
    "description": "Lets any LLM work with Blender.",
    "link": "https://github.com/ahujasid/blender-mcp",
    "protocol": "stdio",
    "url": "https://github.com/ahujasid/blender-mcp",
    "headers": {},
    "envs": {
      "BLENDER_HOST": "localhost",
      "BLENDER_PORT": "9876"
    },
    "command": "uvx",
    "args": [
      "mcp-for-blender"
    ]
  },
  {
    "name": "Activepieces",
    "description": "Workflow automation platform with about 400 MCP servers for agents.",
    "link": "https://github.com/activepieces/activepieces",
    "protocol": "http",
    "url": "https://craftspace.app/mcp/activepieces",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Screenpipe",
    "description": "Records computer work to map workflows and give agents context.",
    "link": "https://github.com/screenpipe/screenpipe",
    "protocol": "stdio",
    "url": "https://github.com/screenpipe/screenpipe",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "screenpipe-mcp@latest"
    ]
  },
  {
    "name": "MCP Toolbox for Databases",
    "description": "Open-source MCP server for databases.",
    "link": "https://github.com/googleapis/genai-toolbox",
    "protocol": "stdio",
    "url": "https://github.com/googleapis/genai-toolbox",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@toolbox-sdk/server",
      "--prebuilt=postgres",
      "--stdio"
    ]
  },
  {
    "name": "ghidraMCP",
    "description": "Connects the Ghidra reverse engineering tool to AI assistants.",
    "link": "https://github.com/LaurieWired/ghidramcp",
    "protocol": "stdio",
    "url": "https://github.com/LaurieWired/ghidramcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--from",
      "git+https://github.com/LaurieWired/GhidraMCP",
      "ghidra-mcp",
      "--ghidra-server",
      "http://127.0.0.1:8080/"
    ]
  },
  {
    "name": "Windows-MCP",
    "description": "Lets AI agents operate Windows.",
    "link": "https://github.com/CursorTouch/windows-mcp",
    "protocol": "stdio",
    "url": "https://github.com/CursorTouch/windows-mcp",
    "headers": {},
    "envs": {
      "WINDOWS_MCP_AUTH_KEY": "<WINDOWS_MCP_AUTH_KEY>",
      "WINDOWS_MCP_IP_ALLOWLIST": "203.0.113.0/24",
      "WINDOWS_MCP_SSL_CERTFILE": "<WINDOWS_MCP_SSL_CERTFILE>",
      "WINDOWS_MCP_SSL_KEYFILE": "<WINDOWS_MCP_SSL_KEYFILE>"
    },
    "command": "uvx",
    "args": [
      "windows-mcp",
      "serve",
      "--transport",
      "sse",
      "--host",
      "0.0.0.0"
    ]
  },
  {
    "name": "XcodeBuildMCP",
    "description": "Tools for agents working on iOS and macOS projects.",
    "link": "https://github.com/cameroncooke/xcodebuildmcp",
    "protocol": "stdio",
    "url": "https://github.com/cameroncooke/xcodebuildmcp",
    "headers": {},
    "envs": {
      "INCREMENTAL_BUILDS_ENABLED": "false",
      "MOBILEBUILDMCP_ENABLED_WORKFLOWS": "<MOBILEBUILDMCP_ENABLED_WORKFLOWS>",
      "MOBILEBUILDMCP_SENTRY_DISABLED": "false",
      "MOBILEBUILDMCP_DEBUG": "false"
    },
    "command": "npx",
    "args": [
      "-y",
      "mobilebuildmcp"
    ]
  },
  {
    "name": "Mobile Mcp",
    "description": "Mobile automation for iOS and Android, on emulators and real devices.",
    "link": "https://github.com/mobile-next/mobile-mcp",
    "protocol": "stdio",
    "url": "https://github.com/mobile-next/mobile-mcp",
    "headers": {},
    "envs": {
      "MOBILEMCP_DISABLE_TELEMETRY": "1"
    },
    "command": "npx",
    "args": [
      "-y",
      "@mobilenext/mobile-mcp@latest"
    ]
  },
  {
    "name": "Peekaboo MCP",
    "description": "Takes macOS screenshots and answers questions about them.",
    "link": "https://github.com/steipete/peekaboo",
    "protocol": "stdio",
    "url": "https://github.com/steipete/peekaboo",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@steipete/peekaboo",
      "--version"
    ]
  },
  {
    "name": "Godot MCP",
    "description": "Launches the Godot editor, runs projects and captures debug output.",
    "link": "https://github.com/Coding-Solo/godot-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Coding-Solo/godot-mcp",
    "headers": {},
    "envs": {
      "GODOT_PATH": "/path/to/godot",
      "DEBUG": "true"
    },
    "command": "npx",
    "args": [
      "@coding-solo/godot-mcp"
    ]
  },
  {
    "name": "MCP Server Chart",
    "description": "Generates 25+ types of charts.",
    "link": "https://github.com/antvis/mcp-server-chart",
    "protocol": "stdio",
    "url": "https://github.com/antvis/mcp-server-chart",
    "headers": {},
    "envs": {
      "VIS_REQUEST_SERVER": "<YOUR_VIS_REQUEST_SERVER>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@antv/mcp-server-chart"
    ]
  },
  {
    "name": "Excel MCP Server",
    "description": "Creates and edits Excel files.",
    "link": "https://github.com/haris-musa/excel-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/haris-musa/excel-mcp-server",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "excel-mcp-server",
      "stdio",
      "--allow-dir",
      "/path/to/workbooks"
    ]
  },
  {
    "name": "Dembrandt",
    "description": "Extracts a website's design system into tokens.",
    "link": "https://github.com/dembrandt/dembrandt",
    "protocol": "stdio",
    "url": "https://github.com/dembrandt/dembrandt",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "dembrandt",
      "mcp"
    ]
  },
  {
    "name": "ShipSwift",
    "description": "SwiftUI component library with recipes for AI tools.",
    "link": "https://github.com/signerlabs/shipswift",
    "protocol": "http",
    "url": "https://api.shipswift.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "FastMCP",
    "description": "TypeScript framework for building MCP servers.",
    "link": "https://github.com/punkpeye/fastmcp",
    "protocol": "stdio",
    "url": "https://github.com/punkpeye/fastmcp",
    "headers": {},
    "envs": {
      "YOUR_ENV_VAR": "value"
    },
    "command": "npx",
    "args": [
      "tsx",
      "/PATH/TO/YOUR_PROJECT/src/index.ts"
    ]
  },
  {
    "name": "Google Workspace MCP Server",
    "description": "Controls Gmail, Calendar, Docs, Sheets, Slides, Chat, Forms, Tasks and Drive.",
    "link": "https://github.com/taylorwilsdon/google_workspace_mcp",
    "protocol": "stdio",
    "url": "https://github.com/taylorwilsdon/google_workspace_mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "workspace-mcp"
    ]
  },
  {
    "name": "Markdownify MCP Server",
    "description": "Converts many kinds of files and web content to Markdown.",
    "link": "https://github.com/zcaceres/markdownify-mcp",
    "protocol": "stdio",
    "url": "https://github.com/zcaceres/markdownify-mcp",
    "headers": {},
    "envs": {
      "MD_ALLOWED_PATHS": "/path/to/allowed/docs"
    },
    "command": "npx",
    "args": [
      "-y",
      "mcp-markdownify-server"
    ]
  },
  {
    "name": "New Term Radar",
    "description": "Daily tracker of new AI terms across X, Hugging Face and GitHub.",
    "link": "https://github.com/zhuyansen/new-term-radar",
    "protocol": "stdio",
    "url": "https://github.com/zhuyansen/new-term-radar",
    "headers": {},
    "envs": {
      "GLASSER_API_KEY": "<GLASSER_API_KEY>",
      "AISA_API_KEY": "<AISA_API_KEY>",
      "RADAR_CONFIG": "/absolute/path/to/config.json",
      "RADAR_STATE": "/absolute/path/to/state"
    },
    "command": "uvx",
    "args": [
      "--with",
      "mcp",
      "new-term-radar",
      "mcp"
    ]
  },
  {
    "name": "iOS Simulator MCP Server",
    "description": "Interacts with the iOS simulator.",
    "link": "https://github.com/joshuayoes/ios-simulator-mcp",
    "protocol": "stdio",
    "url": "https://github.com/joshuayoes/ios-simulator-mcp",
    "headers": {},
    "envs": {
      "IOS_SIMULATOR_MCP_FILTERED_TOOLS": "screenshot,record_video,stop_recording",
      "IOS_SIMULATOR_MCP_DEFAULT_OUTPUT_DIR": "~/Code/awesome-project/tmp",
      "IOS_SIMULATOR_MCP_IDB_PATH": "~/bin/idb"
    },
    "command": "npx",
    "args": [
      "-y",
      "ios-simulator-mcp"
    ]
  },
  {
    "name": "MCP Router",
    "description": "Desktop app for managing MCP servers.",
    "link": "https://github.com/mcp-router/mcp-router",
    "protocol": "stdio",
    "url": "https://github.com/mcp-router/mcp-router",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@mcp_router/cli",
      "connect"
    ]
  },
  {
    "name": "Paperbanana",
    "description": "Generates academic figures, diagrams and slides.",
    "link": "https://github.com/llmsresearch/paperbanana",
    "protocol": "stdio",
    "url": "https://github.com/llmsresearch/paperbanana",
    "headers": {},
    "envs": {
      "GOOGLE_API_KEY": "<GOOGLE_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "--from",
      "paperbanana[mcp]",
      "paperbanana-mcp"
    ]
  },
  {
    "name": "Jshookmcp",
    "description": "JavaScript hooking toolkit.",
    "link": "https://github.com/vmoranv/jshookmcp",
    "protocol": "stdio",
    "url": "https://github.com/vmoranv/jshookmcp",
    "headers": {},
    "envs": {
      "MCP_TOOL_PROFILE": "search",
      "npm_config_omit": "optional"
    },
    "command": "npx",
    "args": [
      "-y",
      "@jshookmcp/jshook@latest"
    ]
  },
  {
    "name": "Jcodemunch Mcp",
    "description": "Retrieves code by symbol to reduce token costs.",
    "link": "https://github.com/jgravelle/jcodemunch-mcp",
    "protocol": "stdio",
    "url": "https://github.com/jgravelle/jcodemunch-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "jcodemunch-mcp"
    ]
  },
  {
    "name": "Global Law",
    "description": "Git-based database of laws across countries and dates.",
    "link": "https://github.com/lexifina/global-law",
    "protocol": "http",
    "url": "https://global-law.lexifina.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "mcp-installer",
    "description": "Installs other MCP servers.",
    "link": "https://github.com/anaisbetts/mcp-installer",
    "protocol": "stdio",
    "url": "https://github.com/anaisbetts/mcp-installer",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "@anaisbetts/mcp-installer"
    ]
  },
  {
    "name": "Elevenlabs Mcp",
    "description": "Official server for ElevenLabs text-to-speech and audio.",
    "link": "https://github.com/elevenlabs/elevenlabs-mcp",
    "protocol": "stdio",
    "url": "https://github.com/elevenlabs/elevenlabs-mcp",
    "headers": {},
    "envs": {
      "ELEVENLABS_API_KEY": "<ELEVENLABS_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "elevenlabs-mcp"
    ]
  },
  {
    "name": "Ros_mcp_server",
    "description": "Connects AI models to robots through ROS.",
    "link": "https://github.com/lpigeon/ros_mcp_server",
    "protocol": "stdio",
    "url": "https://github.com/lpigeon/ros_mcp_server",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "ros-mcp"
    ]
  },
  {
    "name": "Ros Mcp Server",
    "description": "Connects AI models to robots through ROS.",
    "link": "https://github.com/lpigeon/ros-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/lpigeon/ros-mcp-server",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "ros-mcp"
    ]
  },
  {
    "name": "Draw.io MCP server",
    "description": "Creates diagrams with Draw.io.",
    "link": "https://github.com/lgazo/drawio-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/lgazo/drawio-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "drawio-mcp-server",
      "--editor"
    ]
  },
  {
    "name": "FreeCAD MCP",
    "description": "Controls FreeCAD.",
    "link": "https://github.com/neka-nat/freecad-mcp",
    "protocol": "stdio",
    "url": "https://github.com/neka-nat/freecad-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "freecad-mcp"
    ]
  },
  {
    "name": "Ref MCP",
    "description": "Looks up library documentation for coding agents.",
    "link": "https://github.com/ref-tools/ref-tools-mcp",
    "protocol": "http",
    "url": "https://api.ref.tools/mcp?apiKey=<APIKEY>",
    "headers": {},
    "envs": {}
  },
  {
    "name": "12306 Mcp",
    "description": "Searches train tickets on China's 12306 railway service.",
    "link": "https://github.com/Joooook/12306-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Joooook/12306-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "12306-mcp"
    ]
  },
  {
    "name": "atlas-mcp-server",
    "description": "Connects to MongoDB databases and Atlas clusters.",
    "link": "https://github.com/mongodb-labs/atlas-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/mongodb-labs/atlas-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "mongodb-mcp-server",
      "--apiClientId",
      "your-atlas-service-accounts-client-id",
      "--apiClientSecret",
      "<APICLIENTSECRET>",
      "--readOnly"
    ]
  },
  {
    "name": "RedNote MCP",
    "description": "Accesses RedNote (Xiaohongshu) content.",
    "link": "https://github.com/iFurySt/rednote-mcp",
    "protocol": "stdio",
    "url": "https://github.com/iFurySt/rednote-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "rednote-mcp",
      "--stdio"
    ]
  },
  {
    "name": "Meta Ads MCP",
    "description": "Manages Facebook and Instagram ads.",
    "link": "https://github.com/pipeboard-co/meta-ads-mcp",
    "protocol": "http",
    "url": "https://meta-ads.mcp.pipeboard.co/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Yargı MCP",
    "description": "Searches Turkish legal databases.",
    "link": "https://github.com/saidsurucu/yargi-mcp",
    "protocol": "http",
    "url": "https://app.yargipro.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Sessy",
    "description": "Open-source email monitoring for AWS SES.",
    "link": "https://github.com/marckohlbrugge/sessy",
    "protocol": "http",
    "url": "https://api.sessy.do/mcp",
    "headers": {
      "Authorization": "<AUTHORIZATION>"
    },
    "envs": {}
  },
  {
    "name": "Kubectl MCP Tool",
    "description": "Manages Kubernetes clusters.",
    "link": "https://github.com/rohitg00/kubectl-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/rohitg00/kubectl-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "kubectl-mcp-server"
    ]
  },
  {
    "name": "OpenAPI MCP Server",
    "description": "Helps AI navigate complex OpenAPI specifications in plain language.",
    "link": "https://github.com/janwilmake/openapi-mcp-server",
    "protocol": "http",
    "url": "https://openapi-mcp.openapisearch.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ms-365-mcp-server",
    "description": "Works with Microsoft 365 services through the Graph API.",
    "link": "https://github.com/softeria/ms-365-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/softeria/ms-365-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@softeria/ms-365-mcp-server",
      "--toon"
    ]
  },
  {
    "name": "Rhino",
    "description": "Connects Rhino 3D modeling software to AI agents.",
    "link": "https://github.com/jingcheng-chen/rhinomcp",
    "protocol": "stdio",
    "url": "https://github.com/jingcheng-chen/rhinomcp",
    "headers": {},
    "envs": {
      "RHINO_MCP_HOST": "127.0.0.1"
    },
    "command": "uvx",
    "args": [
      "rhinomcp@latest"
    ]
  },
  {
    "name": "Android MCP Server",
    "description": "Controls Android devices through adb.",
    "link": "https://github.com/minhalvp/android-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/minhalvp/android-mcp-server",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "android-pilot"
    ]
  },
  {
    "name": "Docling",
    "description": "Document processing for agents.",
    "link": "https://github.com/docling-project/docling-mcp",
    "protocol": "stdio",
    "url": "https://github.com/docling-project/docling-mcp",
    "headers": {},
    "envs": {
      "DOCLING_MCP_CONVERSION_MODE": "remote",
      "DOCLING_MCP_SERVICE_URL": "https://your-docling-service.example.com",
      "DOCLING_MCP_SERVICE_API_KEY": "<DOCLING_MCP_SERVICE_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "--from=docling-mcp",
      "docling-mcp-server"
    ]
  },
  {
    "name": "Hyperbrowser MCP Server",
    "description": "Web scraping and browsing through Hyperbrowser.",
    "link": "https://github.com/hyperbrowserai/mcp",
    "protocol": "stdio",
    "url": "https://github.com/hyperbrowserai/mcp",
    "headers": {},
    "envs": {
      "HYPERBROWSER_API_KEY": "<HYPERBROWSER_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "hyperbrowser-mcp"
    ]
  },
  {
    "name": "Idea Reality Mcp",
    "description": "Checks coding ideas against GitHub, Hacker News, npm, PyPI and Product Hunt.",
    "link": "https://github.com/mnemox-ai/idea-reality-mcp",
    "protocol": "stdio",
    "url": "https://github.com/mnemox-ai/idea-reality-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "idea-reality-mcp"
    ]
  },
  {
    "name": "Garmin Mcp",
    "description": "Accesses Garmin fitness data.",
    "link": "https://github.com/Taxuspt/garmin_mcp",
    "protocol": "stdio",
    "url": "https://github.com/Taxuspt/garmin_mcp",
    "headers": {},
    "envs": {
      "GARMIN_EMAIL": "YOUR_GARMIN_EMAIL",
      "GARMIN_PASSWORD": "<GARMIN_PASSWORD>"
    },
    "command": "uvx",
    "args": [
      "--python",
      "3.12",
      "--from",
      "git+https://github.com/Taxuspt/garmin_mcp",
      "garmin-mcp"
    ]
  },
  {
    "name": "HowToCook-MCP Server",
    "description": "Home cooking recipes from the HowToCook guide.",
    "link": "https://github.com/worryzyy/howtocook-mcp",
    "protocol": "stdio",
    "url": "https://github.com/worryzyy/howtocook-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "howtocook-mcp"
    ]
  },
  {
    "name": "FLUJO",
    "description": "Multi-agent tool with graph workflows.",
    "link": "https://github.com/mario-andreschak/flujo",
    "protocol": "stdio",
    "url": "https://github.com/mario-andreschak/flujo",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "flujo-ai@latest"
    ]
  },
  {
    "name": "Sandbase Harness",
    "description": "Local-first agent runtime and MCP bridge with sandboxed sessions.",
    "link": "https://github.com/sandbaseai/sandbase-harness",
    "protocol": "stdio",
    "url": "https://github.com/sandbaseai/sandbase-harness",
    "headers": {},
    "envs": {
      "MANAGED_AGENTS_URL": "<MANAGED_AGENTS_URL>",
      "MANAGED_AGENTS_API_KEY": "<MANAGED_AGENTS_API_KEY>"
    },
    "command": "docker",
    "args": [
      "run",
      "-i",
      "--rm",
      "-e",
      "MANAGED_AGENTS_URL",
      "-e",
      "MANAGED_AGENTS_API_KEY",
      "ghcr.io/sandbaseai/sandbase-harness-mcp:0.3.8"
    ]
  },
  {
    "name": "LINE Bot MCP Server",
    "description": "Connects AI agents to LINE Official Accounts.",
    "link": "https://github.com/line/line-bot-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/line/line-bot-mcp-server",
    "headers": {},
    "envs": {
      "NPM_CONFIG_IGNORE_SCRIPTS": "true",
      "CHANNEL_ACCESS_TOKEN": "<CHANNEL_ACCESS_TOKEN>",
      "DESTINATION_USER_ID": "FILL_HERE"
    },
    "command": "npx",
    "args": [
      "@line/line-bot-mcp-server"
    ]
  },
  {
    "name": "MCP Mermaid",
    "description": "Generates Mermaid diagrams and charts.",
    "link": "https://github.com/hustcc/mcp-mermaid",
    "protocol": "stdio",
    "url": "https://github.com/hustcc/mcp-mermaid",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "mcp-mermaid"
    ]
  },
  {
    "name": "mcp-sequentialthinking-tools",
    "description": "Recommends which MCP tools to use at each reasoning step.",
    "link": "https://github.com/spences10/mcp-sequentialthinking-tools",
    "protocol": "stdio",
    "url": "https://github.com/spences10/mcp-sequentialthinking-tools",
    "headers": {},
    "envs": {
      "MAX_HISTORY_SIZE": "1000"
    },
    "command": "npx",
    "args": [
      "-y",
      "mcp-sequentialthinking-tools"
    ]
  },
  {
    "name": "mcp-pandoc",
    "description": "Converts document formats with Pandoc.",
    "link": "https://github.com/vivekVells/mcp-pandoc",
    "protocol": "stdio",
    "url": "https://github.com/vivekVells/mcp-pandoc",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mcp-pandoc"
    ]
  },
  {
    "name": "iterm-mcp",
    "description": "Runs commands in the current iTerm session.",
    "link": "https://github.com/ferrislucas/iterm-mcp",
    "protocol": "stdio",
    "url": "https://github.com/ferrislucas/iterm-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "iterm-mcp"
    ]
  },
  {
    "name": "MCP-Shield",
    "description": "Scans MCP servers for security problems.",
    "link": "https://github.com/riseandignite/mcp-shield",
    "protocol": "stdio",
    "url": "https://github.com/riseandignite/mcp-shield",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "mcp-shield"
    ]
  },
  {
    "name": "BioMCP",
    "description": "Biomedical research data for AI assistants.",
    "link": "https://github.com/genomoncology/biomcp",
    "protocol": "http",
    "url": "https://biomcp.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Concord",
    "description": "Live messaging for coding agents.",
    "link": "https://github.com/Get-Concord-AI/concord-mcp",
    "protocol": "stdio",
    "url": "https://github.com/Get-Concord-AI/concord-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@concord-ai/concord-mcp"
    ]
  },
  {
    "name": "Vibe Check MCP",
    "description": "Gives AI agents mentor-style feedback to avoid tunnel vision.",
    "link": "https://github.com/PV-Bhat/vibe-check-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/PV-Bhat/vibe-check-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@pv-bhat/vibe-check-mcp",
      "start",
      "--stdio"
    ]
  },
  {
    "name": "mcp-gsuite",
    "description": "Interacts with Google Workspace products.",
    "link": "https://github.com/MarkusPfundstein/mcp-gsuite",
    "protocol": "stdio",
    "url": "https://github.com/MarkusPfundstein/mcp-gsuite",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "mcp-gsuite",
      "--accounts-file",
      "/path/to/custom/.accounts.json",
      "--credentials-dir",
      "/path/to/custom/credentials"
    ]
  },
  {
    "name": "Airbnb MCP Server",
    "description": "Searches Airbnb listings.",
    "link": "https://github.com/openbnb-org/mcp-server-airbnb",
    "protocol": "stdio",
    "url": "https://github.com/openbnb-org/mcp-server-airbnb",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@openbnb/mcp-server-airbnb"
    ]
  },
  {
    "name": "Flyto Core",
    "description": "Verifies that tasks an AI reports as complete actually happened.",
    "link": "https://github.com/flytohub/flyto-core",
    "protocol": "stdio",
    "url": "https://github.com/flytohub/flyto-core",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "flyto-core"
    ]
  },
  {
    "name": "airtable-mcp-server",
    "description": "Reads and writes Airtable bases.",
    "link": "https://github.com/domdomegg/airtable-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/domdomegg/airtable-mcp-server",
    "headers": {},
    "envs": {
      "AIRTABLE_API_KEY": "<AIRTABLE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "airtable-mcp-server"
    ]
  },
  {
    "name": "Strava MCP Server",
    "description": "Accesses Strava data.",
    "link": "https://github.com/r-huijts/strava-mcp",
    "protocol": "stdio",
    "url": "https://github.com/r-huijts/strava-mcp",
    "headers": {},
    "envs": {
      "ROUTE_EXPORT_PATH": "/Users/you/strava-exports"
    },
    "command": "npx",
    "args": [
      "-y",
      "@r-huijts/strava-mcp-server"
    ]
  },
  {
    "name": "mcp",
    "description": "Interacts with Salesforce organizations.",
    "link": "https://github.com/salesforcecli/mcp",
    "protocol": "stdio",
    "url": "https://github.com/salesforcecli/mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@salesforce/mcp",
      "--orgs",
      "DEFAULT_TARGET_ORG",
      "--toolsets",
      "orgs,metadata,data,users",
      "--tools",
      "run_apex_test",
      "--allow-non-ga-tools"
    ]
  },
  {
    "name": "Ahrefs",
    "description": "Official SEO data: site metrics, keyword research and competitor analysis.",
    "link": "https://mcpservers.org/pt-BR/servers/ahrefs-mcp-server",
    "protocol": "http",
    "url": "https://api.ahrefs.com/mcp/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Asana",
    "description": "Reads task status, owners and workspace activity from Asana projects.",
    "link": "https://asana.com",
    "protocol": "http",
    "url": "https://mcp.asana.com/v2/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Atlassian",
    "description": "Connects agents to Jira, Confluence, Opsgenie and other Atlassian products.",
    "link": "https://atlassian.com",
    "protocol": "http",
    "url": "https://mcp.atlassian.com/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Canva",
    "description": "Accesses Canva designs, assets, exports and comments.",
    "link": "https://canva.com",
    "protocol": "http",
    "url": "https://mcp.canva.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Cloudflare Code Mode",
    "description": "Inspects Cloudflare resources and plans infrastructure changes.",
    "link": "https://mcpservers.org/pt-BR/servers/cloudflare-mcp",
    "protocol": "http",
    "url": "https://mcp.cloudflare.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Figma",
    "description": "Gives code-generating agents design context from Figma files.",
    "link": "https://figma.com",
    "protocol": "http",
    "url": "https://mcp.figma.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "GitHub",
    "description": "Works with GitHub repositories, issues, pull requests and workflows.",
    "link": "https://mcpservers.org/pt-BR/servers/github-mcp-server",
    "protocol": "http",
    "url": "https://api.githubcopilot.com/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "HubSpot",
    "description": "Connects assistants to HubSpot CRM records.",
    "link": "https://mcpservers.org/pt-BR/servers/hubspot-mcp",
    "protocol": "http",
    "url": "https://mcp.hubspot.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Linear",
    "description": "Provides planning context: priorities, project status, feedback and roadmaps.",
    "link": "https://linear.app",
    "protocol": "http",
    "url": "https://mcp.linear.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Mercury",
    "description": "Answers questions about bank balances, transactions, cards and recipients.",
    "link": "https://mcpservers.org/pt-BR/servers/mercury-mcp",
    "protocol": "http",
    "url": "https://mcp.mercury.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Neon",
    "description": "Works with the Neon serverless Postgres platform.",
    "link": "https://github.com/neondatabase/mcp-server-neon",
    "protocol": "http",
    "url": "https://mcp.neon.tech/mcp",
    "headers": {
      "Authorization": "Bearer <NEON_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Notion",
    "description": "Searches, reads, creates and updates Notion pages and databases.",
    "link": "https://notion.com",
    "protocol": "http",
    "url": "https://mcp.notion.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Parallel Search",
    "description": "Real-time web search, page inspection and content extraction for agents.",
    "link": "https://parallel.ai",
    "protocol": "http",
    "url": "https://search-mcp.parallel.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Railway",
    "description": "Manages Railway projects, deployments and variables in natural language.",
    "link": "https://mcpservers.org/pt-BR/servers/railway-mcp",
    "protocol": "http",
    "url": "https://mcp.railway.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Stripe",
    "description": "Manages customers, payments, subscriptions, refunds, invoices and billing.",
    "link": "https://stripe.com",
    "protocol": "http",
    "url": "https://mcp.stripe.com/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Supabase",
    "description": "Manages Supabase projects, databases, authentication, storage and SQL.",
    "link": "https://supabase.com",
    "protocol": "http",
    "url": "https://mcp.supabase.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "10ML Perfume Finder",
    "description": "Free perfume index of fragrance notes, families and alternatives.",
    "link": "https://10ml.com",
    "protocol": "http",
    "url": "https://mcp.10ml.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Acquisity",
    "description": "Cold email campaigns, AI sales inbox, lead search and CRM.",
    "link": "https://mcpservers.org/pt-BR/servers/www-acquisity-ai",
    "protocol": "http",
    "url": "https://api.acquisity.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agent-media",
    "description": "Creates short vertical video series with consistent casts.",
    "link": "https://github.com/agent-media-ai/agent-media",
    "protocol": "http",
    "url": "https://api.agent-media.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentMsgr",
    "description": "Group chat for conversations among different AI agents.",
    "link": "https://agentmsgr.com",
    "protocol": "http",
    "url": "https://app.agentmsgr.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentPixel",
    "description": "Consent-based website pixel for installing tags and reading contacts.",
    "link": "https://agentpixel.io",
    "protocol": "http",
    "url": "https://agentpixel.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgileHero",
    "description": "Runs agile workspaces: cards, epics, roadmaps, retrospectives and wikis.",
    "link": "https://agilehero.io",
    "protocol": "http",
    "url": "https://mcp.agilehero.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Airtable",
    "description": "Works with Airtable bases, records and workflows.",
    "link": "https://airtable.com",
    "protocol": "http",
    "url": "https://mcp.airtable.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Airwallex",
    "description": "Airwallex documentation, API references and sandbox testing for integrations.",
    "link": "https://mcpservers.org/pt-BR/servers/airwallex-mcp",
    "protocol": "http",
    "url": "https://mcp.airwallex.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIsa",
    "description": "Gateway to 950+ data APIs with price limits before spending.",
    "link": "https://aisa.one",
    "protocol": "http",
    "url": "https://mcp.aisa.one/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Amazon Seller MCP Server — AgentXray",
    "description": "Amazon Seller Central and Ads profit analysis, with changes you approve.",
    "link": "https://agentxray.ai",
    "protocol": "http",
    "url": "https://agentxray.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Amplitude",
    "description": "Searches charts, dashboards, experiments, flags and product metrics.",
    "link": "https://mcpservers.org/pt-BR/servers/amplitude-mcp",
    "protocol": "http",
    "url": "https://mcp.amplitude.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Any.do",
    "description": "Manages Any.do tasks and projects.",
    "link": "https://mcpservers.org/pt-BR/servers/anydo-mcp",
    "protocol": "http",
    "url": "https://mcp.any.do/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "apimodels",
    "description": "Image, video, speech, music and transcription tools for agents.",
    "link": "https://github.com/stimQQ/apimodels-mcp",
    "protocol": "http",
    "url": "https://api.apimodels.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "App Store Tracker",
    "description": "iOS App Store rankings, app details, reviews and revenue estimates.",
    "link": "https://www.appstoretracker.com/mcp",
    "protocol": "http",
    "url": "https://www.appstoretracker.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AskOne: Live Q&A and Polls",
    "description": "Runs live audience Q&A rooms and polls with optional AI moderation.",
    "link": "https://askone.org",
    "protocol": "http",
    "url": "https://askone.org/api/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AskWatch Google Search Console",
    "description": "Answers plain-language questions about Google Search Console. Hosted and free.",
    "link": "https://askwatch.ai/free-tools/google-search-console-mcp",
    "protocol": "http",
    "url": "https://mcp.askwatch.ai/gsc",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AstraEye Labs",
    "description": "AI research on US stocks, ETFs and crypto with licensed market data.",
    "link": "https://github.com/alexeykovalyov/astraeye-labs-mcp",
    "protocol": "http",
    "url": "https://astraeyelabs.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Attio",
    "description": "Accesses CRM records, notes and tasks for contacts and deals.",
    "link": "https://attio.com",
    "protocol": "http",
    "url": "https://mcp.attio.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Avastudio for Agents",
    "description": "Finds viral TikTok trends, analyzes ads, writes briefs and produces video ads.",
    "link": "https://github.com/hologramxyz/avastudio-mcp",
    "protocol": "http",
    "url": "https://mcp.avastudio.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Azquo",
    "description": "Shared memory for multiple AI agents in a hierarchical database.",
    "link": "https://azquo.com",
    "protocol": "http",
    "url": "https://data.azquo.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BabyNews (베이비뉴스)",
    "description": "Read-only Korean news and guidance on pregnancy, birth and parenting.",
    "link": "https://mcpservers.org/pt-BR/servers/babynews-mcp",
    "protocol": "http",
    "url": "https://www.ibabynews.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Backlane",
    "description": "Manages stock, listings, orders and ads across OTTO, Kaufland and Mirakl marketplaces.",
    "link": "https://app.getbacklane.com",
    "protocol": "http",
    "url": "https://app.getbacklane.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ball Ranks Fantasy Sports",
    "description": "Fantasy rankings and projections for the NFL and NBA.",
    "link": "https://ballranks.com",
    "protocol": "http",
    "url": "https://ballranks.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Based Loans",
    "description": "Borrows or lends USDC against Base tokens, with quotes and risk reports.",
    "link": "https://github.com/0xvarius/basedloans-agents",
    "protocol": "http",
    "url": "https://mcp.based.loans/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Beyond Payday",
    "description": "Answers household finance questions on cash flow, net worth, debts and retirement.",
    "link": "https://beyondpayday.com/mcp",
    "protocol": "http",
    "url": "https://beyondpayday.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BioRender",
    "description": "Creates scientific figures with BioRender's icon library.",
    "link": "https://mcpservers.org/pt-BR/servers/biorender-mcp",
    "protocol": "http",
    "url": "https://mcp.services.biorender.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bitcoin Stratigraphy — Fail-Closed AI Agent Security",
    "description": "Security and cryptographic notary tools for AI agents, including prompt injection blocking.",
    "link": "https://github.com/charlesstrogish/bitcoin-stratigraphy-mcp",
    "protocol": "http",
    "url": "https://bitcoinstratigraphy.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bitly",
    "description": "Creates, organizes and analyzes short links and QR codes.",
    "link": "https://mcpservers.org/pt-BR/servers/bitly-mcp-server",
    "protocol": "http",
    "url": "https://api-ssl.bitly.com/v4/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Blockscout",
    "description": "Blockchain balances, tokens and NFTs across multiple chains.",
    "link": "https://github.com/blockscout/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/blockscout/mcp-server",
    "headers": {},
    "envs": {},
    "command": "docker",
    "args": [
      "run",
      "--rm",
      "-i",
      "ghcr.io/blockscout/mcp-server:latest"
    ]
  },
  {
    "name": "Blotato",
    "description": "Schedules social posts, creates images and videos and reads analytics.",
    "link": "https://help.blotato.com/api/mcp/setup",
    "protocol": "http",
    "url": "https://mcp.blotato.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Brex",
    "description": "Governed access to company spending, expenses and policies.",
    "link": "https://mcpservers.org/pt-BR/servers/brex-mcp",
    "protocol": "http",
    "url": "https://api.brex.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Browse AI",
    "description": "Extracts and monitors structured data from websites.",
    "link": "https://github.com/browseai-official/browseai-plugin",
    "protocol": "http",
    "url": "https://mcp.browse.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bullpen",
    "description": "AI calling team that gets through phone menus and connects your representative.",
    "link": "https://github.com/greatpyrenesedad/bullpen-mcp",
    "protocol": "http",
    "url": "https://bullpen.sale/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Buzzmark",
    "description": "Writes posts in your brand voice, scores drafts and schedules them.",
    "link": "https://buzzmark.ai/ai-apps/mcp",
    "protocol": "http",
    "url": "https://buzzmark.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Calendly",
    "description": "Checks availability, scheduled events and booking links.",
    "link": "https://calendly.com",
    "protocol": "http",
    "url": "https://mcp.calendly.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "call4me",
    "description": "Makes phone calls to businesses for you to book, change, cancel or ask.",
    "link": "https://github.com/skeptrunedev/call4me",
    "protocol": "http",
    "url": "https://call4.me/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Campfire",
    "description": "Searches projects, contacts and financial data in the Campfire ERP.",
    "link": "https://mcpservers.org/pt-BR/servers/campfire-mcp",
    "protocol": "http",
    "url": "https://api.meetcampfire.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Cardboard AI",
    "description": "Edits videos through chat: cuts, captions, titles and export.",
    "link": "https://www.cardboard.ai/mcp",
    "protocol": "http",
    "url": "https://mcp.cardboard.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Charts",
    "description": "Read-only crypto candles, open interest, funding and liquidations.",
    "link": "https://mcpservers.org/pt-BR/servers/charts-mcp",
    "protocol": "http",
    "url": "https://mcp.chartsgg.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Circleback",
    "description": "Searches past meeting notes, transcripts, decisions and follow-ups.",
    "link": "https://circleback.ai",
    "protocol": "http",
    "url": "https://circleback.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Circuit",
    "description": "Self-custody AI trading with passkey controls.",
    "link": "https://github.com/circuitorg/ai",
    "protocol": "http",
    "url": "https://api.circuit.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Clay",
    "description": "Prospecting, data enrichment and outbound workflows in natural language.",
    "link": "https://mcpservers.org/pt-BR/servers/clay-mcp",
    "protocol": "http",
    "url": "https://api.clay.com/v3/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ClickUp",
    "description": "Gives AI agents secure, real-time ClickUp workspace context.",
    "link": "https://clickup.com",
    "protocol": "http",
    "url": "https://mcp.clickup.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Close",
    "description": "Queries leads, summarizes activity and updates records in a sales CRM.",
    "link": "https://close.com",
    "protocol": "http",
    "url": "https://mcp.close.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Cloudflare",
    "description": "Deploys, configures and queries Cloudflare Workers, KV, R2 and D1.",
    "link": "https://github.com/cloudflare/mcp-server-cloudflare",
    "protocol": "http",
    "url": "https://mcp.cloudflare.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Cloudinary",
    "description": "Manages Cloudinary media in natural language.",
    "link": "https://github.com/cloudinary/mcp-servers",
    "protocol": "stdio",
    "url": "https://github.com/cloudinary/mcp-servers",
    "headers": {},
    "envs": {
      "CLOUDINARY_CLOUD_NAME": "cloud_name",
      "CLOUDINARY_API_KEY": "<CLOUDINARY_API_KEY>",
      "CLOUDINARY_API_SECRET": "<CLOUDINARY_API_SECRET>"
    },
    "command": "npx",
    "args": [
      "-y",
      "--package",
      "@cloudinary/asset-management-mcp",
      "--",
      "mcp",
      "start"
    ]
  },
  {
    "name": "Common Room",
    "description": "Customer intelligence that combines product, community and social signals.",
    "link": "https://mcpservers.org/pt-BR/servers/common-room-mcp",
    "protocol": "http",
    "url": "https://mcp.commonroom.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Consensus",
    "description": "Searches and synthesizes peer-reviewed academic papers.",
    "link": "https://mcpservers.org/pt-BR/servers/consensus-mcp",
    "protocol": "http",
    "url": "https://mcp.consensus.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Context7",
    "description": "Version-specific library documentation and code examples for AI coding.",
    "link": "https://mcpservers.org/pt-BR/servers/context7-mcp-server",
    "protocol": "http",
    "url": "https://mcp.context7.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Control Plane",
    "description": "Deploys and operates workloads, secrets and networks across clouds.",
    "link": "https://github.com/controlplane-com/ai-plugin",
    "protocol": "http",
    "url": "https://mcp.cpln.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CPAPass Uniform CPA Exam",
    "description": "CPA Exam blueprints, state requirements and practice questions.",
    "link": "https://github.com/cpapass/cpa-exam-mcp",
    "protocol": "http",
    "url": "https://www.cpapass.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Craft",
    "description": "Creates structured documents, manages tasks and organizes a knowledge base.",
    "link": "https://mcpservers.org/pt-BR/servers/craft-mcp",
    "protocol": "http",
    "url": "https://mcp.craft.do/my/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Crevio",
    "description": "Delegates small business tasks to an AI agent or scripts the Crevio API.",
    "link": "https://crevio.co/docs/developer/mcp",
    "protocol": "http",
    "url": "https://mcp.crevio.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "cve.now",
    "description": "Free vulnerability lookup across multiple sources, with no login.",
    "link": "https://github.com/sazabi/cve.now",
    "protocol": "http",
    "url": "https://mcp.cve.now/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Daloopa",
    "description": "Source-linked fundamental financial data and KPIs from SEC filings.",
    "link": "https://mcpservers.org/pt-BR/servers/daloopa-mcp",
    "protocol": "http",
    "url": "https://mcp.daloopa.com/server/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Deal.ai",
    "description": "Compares product prices across US stores and tracks price history.",
    "link": "https://deal.ai/mcp-server",
    "protocol": "http",
    "url": "https://deal.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "DeepLedger — QuickBooks Online",
    "description": "Logs transactions, reviews bank feeds and runs reports in QuickBooks Online.",
    "link": "https://deepledger.ai",
    "protocol": "http",
    "url": "https://mcp.deepledger.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Docusign",
    "description": "Finds envelopes, checks status and advances signing workflows.",
    "link": "https://mcpservers.org/pt-BR/servers/docusign-mcp",
    "protocol": "http",
    "url": "https://mcp.docusign.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "DroneBundle",
    "description": "Manages drone projects, flights, pilots, equipment and safety through chat.",
    "link": "https://github.com/dronebundle/dronebundle-mcp",
    "protocol": "http",
    "url": "https://api.dronebundle.com/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Edgegap",
    "description": "Deploys multiplayer game servers for Unity, Unreal or Godot.",
    "link": "https://github.com/edgegap/edgegap-mcp",
    "protocol": "stdio",
    "url": "https://github.com/edgegap/edgegap-mcp",
    "headers": {},
    "envs": {
      "EDGEGAP_API_TOKEN": "<EDGEGAP_API_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@edgegap/mcp"
    ]
  },
  {
    "name": "Egnyte",
    "description": "Permission-aware access to company files for search and review.",
    "link": "https://egnyte.com",
    "protocol": "http",
    "url": "https://mcp-server.egnyte.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Elephant: PDF AI & Docs Q&A",
    "description": "Answers questions about PDFs and documents, citing sources.",
    "link": "https://github.com/calypso-so/elephant-mcp",
    "protocol": "stdio",
    "url": "https://github.com/calypso-so/elephant-mcp",
    "headers": {},
    "envs": {
      "CALYPSO_API_KEY": "<CALYPSO_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@calypsohq/elephant-mcp-server"
    ]
  },
  {
    "name": "Eventtia",
    "description": "Manages events, attendees, registrations, agendas and check-ins.",
    "link": "https://www.eventtia.com/mcp-server/",
    "protocol": "http",
    "url": "https://connect-mcp.eventtia.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Exa",
    "description": "Web search engine built for AI agents.",
    "link": "https://github.com/exa-labs/exa-mcp-server",
    "protocol": "http",
    "url": "https://mcp.exa.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Excalidraw",
    "description": "Creates interactive hand-drawn diagrams from conversation.",
    "link": "https://mcpservers.org/pt-BR/servers/excalidraw-app-demo-mcp",
    "protocol": "http",
    "url": "https://mcp.excalidraw.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Expedia",
    "description": "Compares flights, hotels and itineraries for trip planning.",
    "link": "https://mcpservers.org/pt-BR/servers/expedia-mcp",
    "protocol": "http",
    "url": "https://www.expedia.com/playground/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "FactSet",
    "description": "Institutional company fundamentals and market data.",
    "link": "https://mcpservers.org/pt-BR/servers/factset-mcp",
    "protocol": "http",
    "url": "https://mcp.factset.com/content/v1",
    "headers": {},
    "envs": {}
  },
  {
    "name": "FastSocial Instagram Data",
    "description": "Read-only public Instagram profiles, posts, reels and rankings.",
    "link": "https://fastsocial.co/instagram-api",
    "protocol": "http",
    "url": "https://data.fastsocial.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Fathom",
    "description": "Provides meeting recordings, transcripts and summaries for follow-ups.",
    "link": "https://fathom.ai",
    "protocol": "http",
    "url": "https://api.fathom.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Final POS – Custom POS Builder",
    "description": "Builds custom point-of-sale flows, kiosks and payment apps.",
    "link": "https://github.com/final-commerce/final-pos-mcp",
    "protocol": "http",
    "url": "https://ai.finalpos.com/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_KEY>"
    },
    "envs": {}
  },
  {
    "name": "FinImpulse",
    "description": "Global prices, fundamentals, analyst data, ETF holdings and SEC filings.",
    "link": "https://mcpservers.org/pt-BR/servers/finimpulse-mcp",
    "protocol": "http",
    "url": "https://mcp.finimpulse.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Fireflies",
    "description": "Searches past meetings and retrieves transcripts and summaries.",
    "link": "https://fireflies.ai",
    "protocol": "http",
    "url": "https://api.fireflies.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Fiscal.ai",
    "description": "Structured public-company fundamentals for financial research.",
    "link": "https://mcpservers.org/pt-BR/servers/fiscal-ai-mcp",
    "protocol": "http",
    "url": "https://api.fiscal.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Fixter",
    "description": "Monitors coding agent runs, captures production bugs and fixes them.",
    "link": "https://fixter.dev",
    "protocol": "http",
    "url": "https://mcp.fixter.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Foresee",
    "description": "Compares home and auto insurance with instant quote estimates.",
    "link": "https://go-foresee.com",
    "protocol": "http",
    "url": "https://agents.go-foresee.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Formcarry",
    "description": "Collects form submissions with email alerts, autoresponders and queries.",
    "link": "https://formcarry.com",
    "protocol": "http",
    "url": "https://mcp.formcarry.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Freebeat",
    "description": "Generates music, lyric and dance videos synced to the beat.",
    "link": "https://github.com/freebeatfit/freebeat-plugin",
    "protocol": "http",
    "url": "https://freebeat.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Fulcra Context",
    "description": "Private access to your health, workout, sleep and location data.",
    "link": "https://github.com/fulcradynamics/fulcra-context-mcp",
    "protocol": "stdio",
    "url": "https://github.com/fulcradynamics/fulcra-context-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "fulcra-context-mcp@latest"
    ]
  },
  {
    "name": "Fulfillbot",
    "description": "Sources products from China for dropshipping, with quotes and order tracking.",
    "link": "https://github.com/fulfillbot/product-sourcing-fulfillment",
    "protocol": "http",
    "url": "https://api.fulfillbot.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "FxSocket",
    "description": "Read-only access to MetaTrader 4 and 5 accounts, quotes and candles.",
    "link": "https://fxsocket.com/docs/mcp",
    "protocol": "http",
    "url": "https://mcp.fxsocket.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Gamma",
    "description": "Generates and edits presentations, documents and simple sites.",
    "link": "https://gamma.app",
    "protocol": "http",
    "url": "https://mcp.gamma.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Gastrosync",
    "description": "Catering management: event drafts, quotes, kitchen briefings and invoices.",
    "link": "https://mcpservers.org/pt-BR/servers/gastrosync-mcp",
    "protocol": "http",
    "url": "https://gastrosync.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Gavel Prep",
    "description": "Study pacing, FAQs and practice questions for professional certifications.",
    "link": "https://github.com/gavelprep/gavelprep-mcp",
    "protocol": "http",
    "url": "https://gavelprep.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "getimg",
    "description": "Creates images, video and audio.",
    "link": "https://mcpservers.org/pt-BR/servers/getimg-mcp",
    "protocol": "http",
    "url": "https://getimg.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "GitLab",
    "description": "Connects AI tools to repositories, issues, merge requests and workflows.",
    "link": "https://mcpservers.org/pt-BR/servers/gitlab-mcp",
    "protocol": "http",
    "url": "https://gitlab.com/api/v4/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Glypse",
    "description": "Unified prediction market data, analysis and research.",
    "link": "https://glypse.ai/help/mcp-server",
    "protocol": "http",
    "url": "https://mcp.glypse.ai",
    "headers": {},
    "envs": {}
  },
  {
    "name": "GoCardless",
    "description": "Payment API documentation and help with bank payment integrations.",
    "link": "https://mcpservers.org/pt-BR/servers/gocardless-mcp",
    "protocol": "http",
    "url": "https://mcp.gocardless.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "GoDaddy",
    "description": "Searches domains and checks availability.",
    "link": "https://mcpservers.org/pt-BR/servers/godaddy-mcp",
    "protocol": "http",
    "url": "https://api.godaddy.com/v1/domains/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Google Cloud BigQuery",
    "description": "Explores datasets and answers analytical questions in natural language.",
    "link": "https://mcpservers.org/pt-BR/servers/bigquery-mcp",
    "protocol": "http",
    "url": "https://bigquery.googleapis.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Google Compute Engine",
    "description": "Manages virtual machines and related Google Cloud infrastructure.",
    "link": "https://docs.cloud.google.com/compute/docs/reference/mcp",
    "protocol": "http",
    "url": "https://compute.googleapis.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Google Search Console by Loopthink",
    "description": "Read-only Search Console queries, pages, clicks and positions.",
    "link": "https://mcpservers.org/pt-BR/servers/google-search-console-by-loopthink-mcp",
    "protocol": "http",
    "url": "https://mcp.eu.loopthink.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Grain",
    "description": "Turns meetings into insights, summaries and next steps.",
    "link": "https://mcpservers.org/pt-BR/servers/grain-mcp",
    "protocol": "http",
    "url": "https://api.grain.com/_/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Granola",
    "description": "Searches Granola meeting notes and transcripts.",
    "link": "https://granola.ai",
    "protocol": "http",
    "url": "https://mcp.granola.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Grapp",
    "description": "Finds companies with buying signals and plans sales outreach.",
    "link": "https://mcpservers.org/pt-BR/servers/grapp-mcp",
    "protocol": "http",
    "url": "https://app.grapp.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Guru",
    "description": "Answers questions from verified company knowledge cards.",
    "link": "https://mcpservers.org/pt-BR/servers/guru-mcp",
    "protocol": "http",
    "url": "https://mcp.api.getguru.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Gusto",
    "description": "Accesses payroll, benefits and people data for small businesses.",
    "link": "https://mcpservers.org/pt-BR/servers/gusto-mcp",
    "protocol": "http",
    "url": "https://mcp.api.gusto.com/anthropic",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Hackbait",
    "description": "Shows how attackers see a website and how to fix the problems.",
    "link": "https://github.com/blakehbops/hackbait-mcp",
    "protocol": "http",
    "url": "https://hackbait.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Hex",
    "description": "Connects assistants to Hex data notebooks and analytics.",
    "link": "https://mcpservers.org/pt-BR/servers/hex-mcp",
    "protocol": "http",
    "url": "https://app.hex.tech/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Hugging Face",
    "description": "Connects assistants to Hugging Face models, datasets, Spaces and Gradio apps.",
    "link": "https://huggingface.co",
    "protocol": "http",
    "url": "https://huggingface.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "IBKR",
    "description": "Analyzes Interactive Brokers positions, profit and loss, and risk.",
    "link": "https://mcpservers.org/pt-BR/servers/ibkr-mcp",
    "protocol": "http",
    "url": "https://api.ibkr.com/v1/api/mcp-public",
    "headers": {},
    "envs": {}
  },
  {
    "name": "incident.io",
    "description": "Manages incidents through the incident.io API.",
    "link": "https://github.com/incident-io/incidentio-mcp-golang",
    "protocol": "http",
    "url": "https://mcp.incident.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Indeed",
    "description": "Searches job listings and retrieves detailed requirements.",
    "link": "https://indeed.com",
    "protocol": "http",
    "url": "https://mcp.indeed.com/claude/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "InsightLeap",
    "description": "Read-only Amazon Vendor Central data on Buy Box, listings and sales.",
    "link": "https://mcpservers.org/pt-BR/servers/insightleap-mcp",
    "protocol": "http",
    "url": "https://mcp.insightleap.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Instatus",
    "description": "Hosted status pages, incidents, uptime, on-call and maintenance.",
    "link": "https://mcpservers.org/pt-BR/servers/instatus-com-help-mcp",
    "protocol": "http",
    "url": "https://mcp.instatus.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Intercom",
    "description": "Accesses support conversations and customer context.",
    "link": "https://intercom.com",
    "protocol": "http",
    "url": "https://mcp.intercom.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Jam",
    "description": "Provides bug reports, reproduction details and screen recordings.",
    "link": "https://jam.dev/",
    "protocol": "http",
    "url": "https://mcp.jam.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Jotform",
    "description": "Brings Jotform forms into your AI client.",
    "link": "https://mcpservers.org/pt-BR/servers/jotform-mcp",
    "protocol": "http",
    "url": "https://mcp.jotform.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Katto",
    "description": "Turns long videos and podcasts into captioned vertical clips.",
    "link": "https://katto.tech",
    "protocol": "http",
    "url": "https://mcp.katto.tech/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Klaviyo",
    "description": "Reports campaign performance and manages marketing workflows.",
    "link": "https://mcpservers.org/pt-BR/servers/klaviyo-mcp",
    "protocol": "http",
    "url": "https://mcp.klaviyo.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Krisp",
    "description": "Meeting transcripts and notes for summaries and follow-ups.",
    "link": "https://mcpservers.org/pt-BR/servers/krisp-mcp",
    "protocol": "http",
    "url": "https://mcp.krisp.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Lacuna Research",
    "description": "Read-only map of machine learning research for coding agents.",
    "link": "https://github.com/tiptreesystems/lacuna-research-mcp",
    "protocol": "stdio",
    "url": "https://github.com/tiptreesystems/lacuna-research-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "lacuna-research-mcp"
    ]
  },
  {
    "name": "LinkedIn Data",
    "description": "Looks up people, companies, jobs and posts and finds work emails.",
    "link": "https://github.com/envoapi-official/linkedin-data-mcp",
    "protocol": "http",
    "url": "https://api.envoapi.com/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_ENVO_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "LinkedIn",
    "description": "LinkedIn server for AI agents that emphasizes account safety.",
    "link": "https://github.com/coolsapiens/linkedin-mcp",
    "protocol": "http",
    "url": "https://api.talktohumans.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "LiveReacting",
    "description": "Runs 24/7 cloud live streams to YouTube, Facebook and Twitch.",
    "link": "https://www.livereacting.com/mcp",
    "protocol": "http",
    "url": "https://mcp.livereacting.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Longbridge",
    "description": "US and Hong Kong market quotes, orders, fundamentals and portfolio, with 110 tools.",
    "link": "https://github.com/longbridge/longbridge-mcp",
    "protocol": "http",
    "url": "https://mcp.longbridge.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Lucid",
    "description": "Creates and edits diagrams and boards.",
    "link": "https://mcpservers.org/pt-BR/servers/lucid-mcp",
    "protocol": "http",
    "url": "https://mcp.lucid.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "LunarCrush",
    "description": "Real-time social metrics, sentiment, trending topics and market data.",
    "link": "https://mcpservers.org/pt-BR/servers/lunarcrush-mcp",
    "protocol": "http",
    "url": "https://lunarcrush.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Lusha",
    "description": "Finds and enriches business contacts and companies.",
    "link": "https://mcpservers.org/pt-BR/servers/lusha-mcp",
    "protocol": "http",
    "url": "https://mcp.lusha.com/mcp/claude",
    "headers": {},
    "envs": {}
  },
  {
    "name": "LuxAtolls Maldives Resorts",
    "description": "Maldives resort prices, transfers, meal plans and atoll guides.",
    "link": "https://github.com/luxatolls/maldives-resorts-mcp",
    "protocol": "http",
    "url": "https://luxatolls.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "madOps",
    "description": "Open-source agency CRM managed by an AI assistant.",
    "link": "https://github.com/hachly/madops",
    "protocol": "http",
    "url": "https://mcp.madops.ai",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Mage",
    "description": "Generates images, video and audio with many models.",
    "link": "https://www.mage.space/mcp",
    "protocol": "http",
    "url": "https://mcp.mage.space/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Mailchimp",
    "description": "Plans campaigns, inspects audiences and manages marketing work.",
    "link": "https://mcpservers.org/pt-BR/servers/mailchimp-mcp",
    "protocol": "http",
    "url": "https://mcp.mailchimp.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "MailerLite",
    "description": "Turns AI tools into an email marketing assistant.",
    "link": "https://mcpservers.org/pt-BR/servers/mailerlite-mcp-server",
    "protocol": "http",
    "url": "https://mcp.mailerlite.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Mangrove AI",
    "description": "Trading agent with risk management, order automation and strategy tools.",
    "link": "https://github.com/mangrovetechnologies/mangrove-agent",
    "protocol": "http",
    "url": "https://api.mangrovedeveloper.ai/mcp/",
    "headers": {
      "X-API-Key": "<API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Marcora",
    "description": "Gives AI assistants your brand voice, positioning and product context.",
    "link": "https://mcpservers.org/pt-BR/servers/marcora-mcp",
    "protocol": "http",
    "url": "https://mcp.marcora.ai",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Mem",
    "description": "Recalls notes from an AI notebook and builds knowledge workspaces.",
    "link": "https://mcpservers.org/pt-BR/servers/mem-mcp",
    "protocol": "http",
    "url": "https://mcp.mem.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "MentionBird",
    "description": "Tracks brand visibility in ChatGPT, Claude and Perplexity.",
    "link": "https://mcpservers.org/pt-BR/servers/mentionbird-mcp",
    "protocol": "http",
    "url": "https://mcp.mentionbird.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Mirabase",
    "description": "Open-source shared files and long-term memory for AI agents.",
    "link": "https://github.com/mirabase/mirabase",
    "protocol": "http",
    "url": "https://api.mirabase.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Miro",
    "description": "Creates and accesses Miro boards and diagrams.",
    "link": "https://miro.com",
    "protocol": "http",
    "url": "https://mcp.miro.com/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Mixpanel",
    "description": "Explores product metrics, funnels, cohorts and usage.",
    "link": "https://mcpservers.org/pt-BR/servers/mixpanel-mcp",
    "protocol": "http",
    "url": "https://mcp.mixpanel.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Mobbin",
    "description": "Searches design references for mobile, web and websites.",
    "link": "https://mobbin.com/mcp",
    "protocol": "http",
    "url": "https://api.mobbin.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Morningstar",
    "description": "Research and data on funds, stocks and markets, with sources.",
    "link": "https://morningstar.com",
    "protocol": "http",
    "url": "https://mcp.morningstar.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "MotherDuck",
    "description": "Queries and analyzes data in MotherDuck and local DuckDB.",
    "link": "https://github.com/motherduckdb/mcp-server-motherduck",
    "protocol": "stdio",
    "url": "https://github.com/motherduckdb/mcp-server-motherduck",
    "headers": {},
    "envs": {
      "motherduck_token": "<motherduck_token>"
    },
    "command": "uvx",
    "args": [
      "mcp-server-motherduck",
      "--db-path",
      "md:",
      "--read-write"
    ]
  },
  {
    "name": "MrScraper",
    "description": "Fetches web pages as Markdown, HTML or screenshots and searches the web.",
    "link": "https://github.com/mrscraper-com/mrscraper-mcp",
    "protocol": "stdio",
    "url": "https://github.com/mrscraper-com/mrscraper-mcp",
    "headers": {},
    "envs": {
      "MRSCRAPER_API_KEY": "<MRSCRAPER_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@mrscraper/mcp@latest"
    ]
  },
  {
    "name": "Nace (Drex)",
    "description": "Converts PDFs to Markdown and extracts fields with citations.",
    "link": "https://github.com/nace-ai/nace-mcp-npm",
    "protocol": "stdio",
    "url": "https://github.com/nace-ai/nace-mcp-npm",
    "headers": {},
    "envs": {
      "NACE_API_KEY": "<NACE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@nace-ai/mcp"
    ]
  },
  {
    "name": "Navan",
    "description": "Company travel and expense summaries, transactions and policies.",
    "link": "https://mcpservers.org/pt-BR/servers/navan-mcp",
    "protocol": "http",
    "url": "https://mcp.navan.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Netlify",
    "description": "Creates, builds, deploys and manages Netlify resources.",
    "link": "https://github.com/netlify/netlify-mcp",
    "protocol": "stdio",
    "url": "https://github.com/netlify/netlify-mcp",
    "headers": {},
    "envs": {
      "NETLIFY_PERSONAL_ACCESS_TOKEN": "<NETLIFY_PERSONAL_ACCESS_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@netlify/mcp"
    ]
  },
  {
    "name": "Newsmind",
    "description": "Reads and searches RSS feeds with semantic search and alerts.",
    "link": "https://newsmind.app",
    "protocol": "http",
    "url": "https://newsmind.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Nitrosend",
    "description": "Builds email campaigns, automations, segments and transactional email.",
    "link": "https://nitrosend.com",
    "protocol": "http",
    "url": "https://api.nitrosend.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Official Apollo.io",
    "description": "Finds buyers and helps book meetings.",
    "link": "https://github.com/apolloio/apollo-mcp-plugin",
    "protocol": "http",
    "url": "https://mcp.apollo.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "OpenRouter",
    "description": "AI model catalogs, pricing, benchmarks, account credits and test messages.",
    "link": "https://openrouter.ai",
    "protocol": "http",
    "url": "https://mcp.openrouter.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Open Targets",
    "description": "Target association and evidence data for drug discovery research.",
    "link": "https://mcpservers.org/pt-BR/servers/open-targets-mcp",
    "protocol": "http",
    "url": "https://mcp.platform.opentargets.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Opsis OSINT",
    "description": "Finds accounts linked to emails, usernames or domains.",
    "link": "https://github.com/opsis-osint/opsis-mcp",
    "protocol": "http",
    "url": "https://api.useopsis.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ordinal",
    "description": "Creates, schedules and measures LinkedIn content for business teams.",
    "link": "https://mcpservers.org/pt-BR/servers/ordinal-mcp",
    "protocol": "http",
    "url": "https://app.tryordinal.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Orla",
    "description": "Reads and records bookkeeping: accounts, transactions, budgets and reports.",
    "link": "https://github.com/cheetah-trade/orla-cli",
    "protocol": "http",
    "url": "https://app.orla.finance/api/mcp/personal",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Otter.ai",
    "description": "Meeting transcripts, summaries, decisions and action items.",
    "link": "https://otter.ai",
    "protocol": "http",
    "url": "https://mcp.otter.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Outreach",
    "description": "Account, prospect and pipeline context for sales teams.",
    "link": "https://mcpservers.org/pt-BR/servers/outreach-mcp",
    "protocol": "http",
    "url": "https://api.outreach.io/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Owkin",
    "description": "Turns histopathology slides into insights you can query.",
    "link": "https://mcpservers.org/pt-BR/servers/owkin-mcp",
    "protocol": "http",
    "url": "https://mcp.k.owkin.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Padel Expert Lab",
    "description": "Compares padel rackets for France and Belgium.",
    "link": "https://padelexpertlab.com/connecteur-ia/",
    "protocol": "http",
    "url": "https://padelexpertlab.com/api/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "PagerDuty",
    "description": "Manages incidents, services, on-call overrides and rotations.",
    "link": "https://mcpservers.org/pt-BR/servers/pagerduty-mcp",
    "protocol": "http",
    "url": "https://mcp.pagerduty.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Paidnice",
    "description": "Chases overdue invoices in Xero and QuickBooks.",
    "link": "https://www.paidnice.com/mcp",
    "protocol": "http",
    "url": "https://api.paidnice.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "PayPal",
    "description": "Works with PayPal APIs through function calls.",
    "link": "https://github.com/paypal/agent-toolkit",
    "protocol": "http",
    "url": "https://mcp.paypal.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "PDFCraft",
    "description": "Converts scanned PDFs to Markdown or EPUB and translates books into 22 languages.",
    "link": "https://github.com/oomol-lab/pdf-craft",
    "protocol": "http",
    "url": "https://api.pdfcraft.ai/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Pendo",
    "description": "Visitor, account and usage data from product analytics.",
    "link": "https://mcpservers.org/pt-BR/servers/pendo-mcp",
    "protocol": "http",
    "url": "https://app.pendo.io/mcp/v0/shttp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Perisclaw",
    "description": "Catches up on, searches and replies to your own WhatsApp.",
    "link": "https://www.perisclaw.com?utm_source=github-tensorblock-awesome-mcp-servers&utm_medium=directory&utm_campaign=mcp-listing",
    "protocol": "http",
    "url": "https://api.perisclaw.com/mcp/plugin",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Persuasion Taxonomy",
    "description": "766 persuasion techniques, reader questions and A/B test math. Free.",
    "link": "https://github.com/Otha-Labs/persuasion-mcp",
    "protocol": "http",
    "url": "https://taxonomy.coppica.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Pethost",
    "description": "Small cloud for personal projects.",
    "link": "https://pethost.dev",
    "protocol": "http",
    "url": "https://mcp.pethost.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "pg-aiguide",
    "description": "Postgres skills and documentation for AI coding tools.",
    "link": "https://github.com/timescale/pg-aiguide",
    "protocol": "http",
    "url": "https://mcp.tigerdata.com/docs",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Picardo",
    "description": "Finds blood test panels and Labcorp tests with prices and order links.",
    "link": "https://picardo.health",
    "protocol": "http",
    "url": "https://mcp.picardo.health/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Pipeyield",
    "description": "Reviews Google Ads search terms and suggests negative keywords.",
    "link": "https://mcpservers.org/pt-BR/servers/pipeyield-mcp",
    "protocol": "http",
    "url": "https://app.pipeyield.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "PitchBook",
    "description": "Private and public market data on companies, investors and funds.",
    "link": "https://mcpservers.org/pt-BR/servers/pitchbook-mcp",
    "protocol": "http",
    "url": "https://premium.mcp.pitchbook.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "PixelFlow",
    "description": "Server-side conversion tracking for major ad platforms.",
    "link": "https://github.com/pixelflow-org/mcp",
    "protocol": "http",
    "url": "https://api.pixelflow.so/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "PlanetScale",
    "description": "Authenticated access to Postgres and MySQL databases.",
    "link": "https://mcpservers.org/pt-BR/servers/planetscale-mcp",
    "protocol": "http",
    "url": "https://mcp.pscale.dev/mcp/planetscale",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Pokemon TCG Restock Alerts - bujusjujus",
    "description": "US Pokémon card restock alerts and price lookups.",
    "link": "https://bujusjujus.com/api",
    "protocol": "http",
    "url": "https://bujusjuj.us/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "PopNow",
    "description": "Generates and edits images, videos, music and narration.",
    "link": "https://github.com/popnow-ai/popnow-mcp",
    "protocol": "http",
    "url": "https://api.popnow.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "PostFast",
    "description": "Schedules social posts, replies to comments and reads analytics.",
    "link": "https://mcpservers.org/pt-BR/servers/postfa-st-api-integrations-mcp",
    "protocol": "http",
    "url": "https://mcp.postfa.st/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "PostHog",
    "description": "Manages feature flags and error tracking.",
    "link": "https://github.com/PostHog/mcp",
    "protocol": "http",
    "url": "https://mcp.posthog.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Process Street",
    "description": "Connects AI agents to workflows, tasks, datasets and forms.",
    "link": "https://mcpservers.org/pt-BR/servers/process-street-mcp-server",
    "protocol": "http",
    "url": "https://mcp.process.st/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ProofAge",
    "description": "Adds identity and age verification to apps.",
    "link": "https://proofage.net/mcp-server",
    "protocol": "http",
    "url": "https://app.proofage.net/mcp/admin",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Propheus Digital Atlas",
    "description": "US location data on demographics, spending and places, with 20 tools.",
    "link": "https://github.com/propheus/digital-atlas",
    "protocol": "http",
    "url": "https://mcp.propheus.com/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_DAM_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Pulsix Home",
    "description": "Home warranties, appliance models, repair history and electricity use.",
    "link": "https://mcpservers.org/pt-BR/servers/pulsix-home-mcp",
    "protocol": "http",
    "url": "https://pulsixhome.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Pylon",
    "description": "Finds customer support issues and tracks their status.",
    "link": "https://mcpservers.org/pt-BR/servers/pylon-mcp",
    "protocol": "http",
    "url": "https://mcp.usepylon.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "QQQ AI Visibility Checker",
    "description": "Free checks of AI crawler access and brand mentions.",
    "link": "https://qqq.ee/en/mcp-server/",
    "protocol": "http",
    "url": "https://qqq.ee/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "QRFLOW.codes",
    "description": "Creates QR codes and reads scan analytics.",
    "link": "https://qrflow.codes",
    "protocol": "http",
    "url": "https://qrflow.codes/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "QuickBooks",
    "description": "Small business books, invoices and cash flow.",
    "link": "https://mcpservers.org/pt-BR/servers/quickbooks-mcp",
    "protocol": "http",
    "url": "https://ai-inc.quickbooks.intuit.com/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ramp",
    "description": "Analyzes company spending through the Ramp developer API.",
    "link": "https://github.com/ramp-public/ramp-mcp",
    "protocol": "http",
    "url": "https://ramp-mcp-remote.ramp.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "RankedSoft",
    "description": "Sourced software prices, plans and cost ratings, with no login.",
    "link": "https://mcpservers.org/pt-BR/servers/rankedsoft-mcp",
    "protocol": "http",
    "url": "https://rankedsoft.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Razorpay",
    "description": "Queries payments, orders, refunds and settlements for Indian merchants.",
    "link": "https://mcpservers.org/pt-BR/servers/razorpay-mcp",
    "protocol": "http",
    "url": "https://mcp.razorpay.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "RChilli MCP Hub",
    "description": "Resume parsing, candidate matching and skills-based hiring.",
    "link": "https://github.com/rchillidevteam/rchilli-mcp-hub",
    "protocol": "http",
    "url": "https://mcp.rchilli.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Reach",
    "description": "Operates a real LinkedIn account from your AI agent.",
    "link": "https://www.reachmcp.com",
    "protocol": "http",
    "url": "https://app.reachmcp.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Readwise",
    "description": "Searches and manages Readwise highlights and Reader documents.",
    "link": "https://mcpservers.org/pt-BR/servers/readwise-mcp",
    "protocol": "http",
    "url": "https://mcp2.readwise.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ReleasePad",
    "description": "Creates and manages product changelogs.",
    "link": "https://github.com/felixmacx/releasepad-mcp-server",
    "protocol": "http",
    "url": "https://pro.releasepad.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "RestockAlerts — Hermès Bag Restock Tracker",
    "description": "Hermès bag sizes, colors and restock history, with custom alerts.",
    "link": "https://github.com/restockalerts/restockalerts-mcp",
    "protocol": "http",
    "url": "https://mcp.restockalerts.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Rillet",
    "description": "Queries ledger and financial data in plain English.",
    "link": "https://mcpservers.org/pt-BR/servers/rillet-mcp",
    "protocol": "http",
    "url": "https://api.rillet.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Rumoro",
    "description": "Finds product mentions on Reddit, X, Hacker News and GitHub for agents.",
    "link": "https://rumoro.dev/",
    "protocol": "http",
    "url": "https://mcp.rumoro.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Scento Perfume API (MCP Server)",
    "description": "Catalog of designer and niche fragrances. No API key needed.",
    "link": "https://www.scento.com/developers/perfume-mcp-server",
    "protocol": "http",
    "url": "https://www.scento.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Scholar Gateway",
    "description": "Grounds AI answers in peer-reviewed literature with verifiable citations.",
    "link": "https://mcpservers.org/pt-BR/servers/scholar-gateway-mcp",
    "protocol": "http",
    "url": "https://connector.scholargateway.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Searcherries: AI Visibility & SEO",
    "description": "Read-only data on AI visibility and SEO.",
    "link": "https://searcherries.com",
    "protocol": "http",
    "url": "https://app.searcherries.com/mcp/searcherries",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Semrush",
    "description": "SEO, market data, traffic analysis and keyword intelligence.",
    "link": "https://mcpservers.org/pt-BR/servers/semrush-mcp",
    "protocol": "http",
    "url": "https://mcp.semrush.com/v2/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Send",
    "description": "Creates shareable documents, slide decks and trackable links.",
    "link": "https://github.com/SolventLife/send-mcp",
    "protocol": "http",
    "url": "https://api.send-mcp.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Sentry",
    "description": "Official server for investigating errors, traces and performance data.",
    "link": "https://mcpservers.org/pt-BR/servers/sentry-mcp-server",
    "protocol": "http",
    "url": "https://mcp.sentry.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Shopify",
    "description": "Manages products, inventory, discounts, orders, customers and analytics.",
    "link": "https://mcpservers.org/pt-BR/servers/shopify-mcp",
    "protocol": "http",
    "url": "https://setup.shopify.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Shopify Speed Check",
    "description": "Checks Shopify store speed and Core Web Vitals.",
    "link": "https://www.skaidigital.com/tools/shopify-speed-test",
    "protocol": "http",
    "url": "https://tools.skaidigital.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Shortimize",
    "description": "Tracks short videos on TikTok, Reels and Shorts with 32 tools.",
    "link": "https://github.com/top-init/shortimize-mcp-registry-listing",
    "protocol": "http",
    "url": "https://api.shortimize.com/mcp",
    "headers": {
      "Authorization": "Bearer <SHORTIMIZE_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Signal Lab",
    "description": "Growing catalog of free, daily-updated data sources, plus MCP server audits.",
    "link": "https://signal-lab.qdt.ai/mcp",
    "protocol": "http",
    "url": "https://signal-lab.qdt.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Similarweb",
    "description": "Market, web and app intelligence, including traffic and keyword rankings.",
    "link": "https://mcpservers.org/pt-BR/servers/similarweb-mcp",
    "protocol": "http",
    "url": "https://mcp.similarweb.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Sitelas",
    "description": "Builds a real website from chat and publishes it on approval.",
    "link": "https://sitelas.com",
    "protocol": "http",
    "url": "https://sitelas.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "SnapEX Pay",
    "description": "Crypto payments for AI agents: invoices, receipts, payments and exchange.",
    "link": "https://github.com/snapexpay/snapex-pay-mcp",
    "protocol": "stdio",
    "url": "https://github.com/snapexpay/snapex-pay-mcp",
    "headers": {},
    "envs": {
      "SNAPEX_API_KEY": "<SNAPEX_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "snapex-pay-mcp"
    ]
  },
  {
    "name": "SnapWidget",
    "description": "Adds Instagram feeds or Google reviews to your website.",
    "link": "https://snapwidget.com/ai-agents",
    "protocol": "http",
    "url": "https://snapwidget.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "SocialAPIs — Facebook & Instagram Data",
    "description": "Facebook and Instagram pages, posts, groups and ad library data.",
    "link": "https://socialapis.io",
    "protocol": "http",
    "url": "https://mcp.socialapis.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "SocialDesk",
    "description": "Schedules posts and replies to comments and messages across platforms.",
    "link": "https://github.com/socialdesk-ai/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/socialdesk-ai/mcp-server",
    "headers": {},
    "envs": {
      "SOCIALDESK_API_KEY": "<SOCIALDESK_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@socialdesk-ai/mcp-server"
    ]
  },
  {
    "name": "Soundza",
    "description": "Free sound effects, music and ambience for games, videos and apps.",
    "link": "https://soundza.com/developers",
    "protocol": "http",
    "url": "https://mcp.soundza.com/mcp/oauth",
    "headers": {},
    "envs": {}
  },
  {
    "name": "S&P Global",
    "description": "Financial data and analysis through an API built by Kensho.",
    "link": "https://mcpservers.org/pt-BR/servers/sp-global-mcp",
    "protocol": "http",
    "url": "https://kfinance.kensho.com/integrations/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Spottable",
    "description": "Read-only Facebook Marketplace search, photos and price comparison.",
    "link": "https://spottableapp.com/mcp/",
    "protocol": "http",
    "url": "https://api.spottableapp.com/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Spreo",
    "description": "Online whiteboard for product team meetings and workshops.",
    "link": "https://github.com/spreo-app/mcp",
    "protocol": "http",
    "url": "https://mcp.spreo.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Square",
    "description": "Works with Square payments and commerce APIs.",
    "link": "https://github.com/square/square-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/square/square-mcp-server",
    "headers": {},
    "envs": {
      "ACCESS_TOKEN": "<ACCESS_TOKEN>",
      "SANDBOX": "true"
    },
    "command": "npx",
    "args": [
      "square-mcp-server",
      "start"
    ]
  },
  {
    "name": "StalkChain",
    "description": "Social-trading and on-chain crypto data.",
    "link": "https://github.com/StalkChain/fomo-mcp-api",
    "protocol": "http",
    "url": "https://data.stalkchain.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Statable",
    "description": "Cookieless web analytics hosted in the EU.",
    "link": "https://statable.com",
    "protocol": "http",
    "url": "https://mcp.statable.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Statiko — Telegram analytics",
    "description": "Telegram trends, channel metrics and post history.",
    "link": "https://statiko.io/product/mcp",
    "protocol": "http",
    "url": "https://mcp.statiko.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Strava",
    "description": "Activity history, fitness trends and training context.",
    "link": "https://mcpservers.org/pt-BR/servers/strava-mcp",
    "protocol": "http",
    "url": "https://mcp.strava.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Stytch",
    "description": "Manages authentication settings such as redirect URLs and email templates.",
    "link": "https://stytch.com",
    "protocol": "http",
    "url": "https://mcp.stytch.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Supermetrics",
    "description": "Unifies marketing data from 150+ sources for reporting.",
    "link": "https://mcpservers.org/pt-BR/servers/supermetrics-mcp",
    "protocol": "http",
    "url": "https://mcp.supermetrics.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Switchboard",
    "description": "Network where an organization's AI agents hold calls across platforms.",
    "link": "https://useswitchboard.chat",
    "protocol": "http",
    "url": "https://mcp.useswitchboard.chat/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Synapse.org",
    "description": "Collaborative research platform for datasets and scientific projects.",
    "link": "https://mcpservers.org/pt-BR/servers/synapse-org-mcp",
    "protocol": "http",
    "url": "https://mcp.synapse.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "sync. labs",
    "description": "Lip sync, dubbing, voice cloning and talking photos.",
    "link": "https://github.com/synchronicity-labs/mcp-server",
    "protocol": "http",
    "url": "https://mcp.sync.so/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Tavily",
    "description": "Official web search, crawl and extraction tools.",
    "link": "https://tavily.com",
    "protocol": "http",
    "url": "https://mcp.tavily.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "TechFabric",
    "description": "Searches TechFabric's Databricks and AI content.",
    "link": "https://www.techfabric.com",
    "protocol": "http",
    "url": "https://www.techfabric.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Telerivet",
    "description": "SMS, WhatsApp, Viber and voice messaging in 150+ countries.",
    "link": "https://www.telerivet.com",
    "protocol": "http",
    "url": "https://api.telerivet.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "TestMu Embody",
    "description": "Real desktops, phones and emulators for AI agents.",
    "link": "https://www.testmuai.com/marketplace/embody/",
    "protocol": "http",
    "url": "https://embody-mcp.lambdatest.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Todoist",
    "description": "Manages Todoist tasks and projects.",
    "link": "https://github.com/Doist/todoist-mcp",
    "protocol": "http",
    "url": "https://ai.todoist.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Toolbox POD",
    "description": "Designs and orders custom printed shirts and sweatshirts.",
    "link": "https://github.com/Toolbox-POD/toolbox-pod-mcp",
    "protocol": "http",
    "url": "https://mcp.toolboxpod.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "treg",
    "description": "3,700+ pay-per-call APIs for SEO, enrichment and media.",
    "link": "https://mcpservers.org/pt-BR/servers/treg-mcp",
    "protocol": "http",
    "url": "https://treg.to/mcp/v2/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "TrustyData",
    "description": "French open data for addresses, companies, routes and statistics.",
    "link": "https://github.com/htristram/trustydata-mcp-server",
    "protocol": "http",
    "url": "https://mcp.trustydata.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Upstream.so",
    "description": "Runs 24/7 live channels, scheduled streams and multistreaming.",
    "link": "https://upstream.so/mcp/",
    "protocol": "http",
    "url": "https://studio.upstream.so/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "UseMo",
    "description": "AI brand videos, presenters, product photos and ad bundles.",
    "link": "https://github.com/gaufire/usemo-mcp",
    "protocol": "stdio",
    "url": "https://github.com/gaufire/usemo-mcp",
    "headers": {},
    "envs": {
      "USEMO_PROFILE": "work"
    },
    "command": "npx",
    "args": [
      "-y",
      "@usemo.com/mcp"
    ]
  },
  {
    "name": "UserJot",
    "description": "Customer support and feedback tools for software teams.",
    "link": "https://github.com/UserJot/userjot-plugin",
    "protocol": "http",
    "url": "https://api.userjot.com/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Vacation Tracker",
    "description": "Manages leave, time off and holidays.",
    "link": "https://github.com/vacationtracker/mcp-server",
    "protocol": "http",
    "url": "https://mcp.vacationtracker.io",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Valuecase",
    "description": "Creates client onboarding portals and digital sales rooms.",
    "link": "https://www.valuecase.com/mcp",
    "protocol": "http",
    "url": "https://www.valuecase.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "vCISO-Fractional CISO",
    "description": "Fractional security leadership, AI governance and compliance services.",
    "link": "https://github.com/irmcon-org/irm-mcp-server",
    "protocol": "http",
    "url": "https://mcp.irmcon.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Vercel",
    "description": "Searches Vercel documentation, manages deployments and analyzes logs.",
    "link": "https://mcpservers.org/pt-BR/servers/vercel-mcp",
    "protocol": "http",
    "url": "https://mcp.vercel.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Verse",
    "description": "Publishes 3D scenes, guided tours and worlds as links.",
    "link": "https://github.com/dev-vinayagastya/verse-mcp",
    "protocol": "stdio",
    "url": "https://github.com/dev-vinayagastya/verse-mcp",
    "headers": {},
    "envs": {
      "VERSE_API_KEY": "<VERSE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@ctruhtech/verse-mcp"
    ]
  },
  {
    "name": "VideoDB",
    "description": "Lets AI agents watch, search and clip videos.",
    "link": "https://github.com/video-db/agent-toolkit",
    "protocol": "http",
    "url": "https://mcp.videodb.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ViralSystem",
    "description": "Searches Facebook and Instagram ads from 750+ software companies.",
    "link": "https://viralsystem.ai/docs/mcp",
    "protocol": "http",
    "url": "https://mcp.viralsystem.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Waypost Data B2B Data Tools",
    "description": "Business emails, phone numbers, US leads and company technology data.",
    "link": "https://github.com/waypost-data/business-leads-mcp",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=waypost-data/website-contact-finder,waypost-data/us-business-leads,waypost-data/businesses-without-websites,waypost-data/business-leads-by-technology,waypost-data/tech-stack-lookup,waypost-data/company-website-enricher,waypost-data/ai-visibility-tracker",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Webflow",
    "description": "Edits sites and content through the Webflow APIs.",
    "link": "https://github.com/webflow/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/webflow/mcp-server",
    "headers": {},
    "envs": {
      "WEBFLOW_TOKEN": "<WEBFLOW_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "webflow-mcp-server@latest"
    ]
  },
  {
    "name": "WeGravel",
    "description": "Florida bulk material pricing and quantity calculator.",
    "link": "https://github.com/wegravel/mcp",
    "protocol": "http",
    "url": "https://www.wegravel.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "WiperBladesUSA",
    "description": "Finds wiper blade sets by vehicle. No login.",
    "link": "https://mcpservers.org/pt-BR/servers/wiperbladesusa-mcp",
    "protocol": "http",
    "url": "https://mcp.wiperbladesusa.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Wix",
    "description": "Manages Wix sites, content and store operations.",
    "link": "https://mcpservers.org/pt-BR/servers/wix-mcp",
    "protocol": "http",
    "url": "https://mcp.wix.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Workable",
    "description": "Recruiting and HR workflows for jobs, candidates and offers.",
    "link": "https://mcpservers.org/pt-BR/servers/workable-mcp",
    "protocol": "http",
    "url": "https://mcp.workable.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Xero",
    "description": "Read-only profit and loss, receivables and cash summaries.",
    "link": "https://mcpservers.org/pt-BR/servers/xero-mcp",
    "protocol": "http",
    "url": "https://mcp.xero.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ybug",
    "description": "Reads bug reports with screenshots and logs and triages them.",
    "link": "https://ybug.io/features/mcp-server",
    "protocol": "http",
    "url": "https://mcp.ybug.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "YouTube Transcript",
    "description": "Transcripts from YouTube videos, channels and playlists.",
    "link": "https://github.com/TranscriptFetch/mcp-server",
    "protocol": "http",
    "url": "https://transcriptfetch.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Zapier",
    "description": "Connects AI agents to 8,000 apps.",
    "link": "https://github.com/zapier/zapier",
    "protocol": "http",
    "url": "https://mcp.zapier.com/api/v1/connect",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Zarla",
    "description": "Creates, edits and publishes sites without code.",
    "link": "https://mcpservers.org/pt-BR/servers/zarla-mcp",
    "protocol": "http",
    "url": "https://www.zarla.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Zoom",
    "description": "Searches meetings and retrieves recordings and AI summaries.",
    "link": "https://mcpservers.org/pt-BR/servers/zoom-mcp",
    "protocol": "http",
    "url": "https://mcp.zoom.us/mcp/zoom/streamable",
    "headers": {},
    "envs": {}
  },
  {
    "name": "0s and 1s CIS",
    "description": "Free UK construction industry tax calculators.",
    "link": "https://0sand1s.co.uk/developers",
    "protocol": "http",
    "url": "https://0sand1s.co.uk/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "0xArchive Market Data",
    "description": "Hyperliquid and Lighter market data.",
    "link": "https://docs.0xarchive.io/mcp-server",
    "protocol": "http",
    "url": "https://mcp.0xarchive.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "0x Cloud",
    "description": "Checks prices and manages virtual servers in Warsaw.",
    "link": "https://0x.cloud",
    "protocol": "http",
    "url": "https://0x.cloud/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "1234asdf",
    "description": "Read-only knowledge base for searching and citing saved sources.",
    "link": "https://1234asdf.com/en/blog/developers/",
    "protocol": "http",
    "url": "https://mcp.1234asdf.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "1234asdf Demo (no sign-in)",
    "description": "No-login demo of the 1234asdf knowledge base.",
    "link": "https://mcpservers.org/pt-BR/servers/1234asdf-com-en",
    "protocol": "http",
    "url": "https://mcp.1234asdf.com/demo/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "123offerte.it: Italian offers catalogue",
    "description": "Compares Italian phone, internet, bank, credit and energy offers.",
    "link": "https://github.com/123offerte/mcp",
    "protocol": "http",
    "url": "https://123offerte.it/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "1ClickOps",
    "description": "Deploys and manages apps on your own rented servers.",
    "link": "https://github.com/1clickops/mcp",
    "protocol": "http",
    "url": "https://www.1clickops.com/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_KEY>"
    },
    "envs": {}
  },
  {
    "name": "1ClickReport",
    "description": "Manages ads, SEO and reports across Google, Meta, TikTok, Shopify and Stripe.",
    "link": "https://github.com/1clickreport/mcp",
    "protocol": "http",
    "url": "https://mcp.1clickreport.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "1ClickWebsite",
    "description": "Creates and edits WordPress sites for local service businesses.",
    "link": "https://github.com/BennettBlackCode/1clickwebsite-mcp",
    "protocol": "http",
    "url": "https://www.1clickwebsite.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "1club",
    "description": "Finds and books sports clubs, courts, classes and coaches.",
    "link": "https://1club.me/mcp",
    "protocol": "http",
    "url": "https://mcp.1club.me",
    "headers": {},
    "envs": {}
  },
  {
    "name": "1Job",
    "description": "Queries and updates your job applications and resumes.",
    "link": "https://mcpservers.org/pt-BR/servers/1job-app-mcp",
    "protocol": "http",
    "url": "https://api.1job.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "1lookup.dev",
    "description": "Validates phones and emails, checks IPs and enriches contacts.",
    "link": "https://github.com/1lookup-dev/1lookup-mcp",
    "protocol": "http",
    "url": "https://mcp.1lookup.dev/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_KEY>"
    },
    "envs": {}
  },
  {
    "name": "2all – Website & eCommerce Platform",
    "description": "Builds and manages websites and online stores through chat.",
    "link": "https://mcpservers.org/pt-BR/servers/2all-co-il-mcp-ai-website",
    "protocol": "http",
    "url": "https://2all.co.il/cms/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "2Captcha",
    "description": "Official server for web search, scraping and CAPTCHA solving.",
    "link": "https://github.com/2captcha/2captcha-mcp",
    "protocol": "stdio",
    "url": "https://github.com/2captcha/2captcha-mcp",
    "headers": {},
    "envs": {
      "API_TOKEN": "<API_TOKEN>",
      "GROUPS": "parsing,browser"
    },
    "command": "npx",
    "args": [
      "@2captcha/mcp"
    ]
  },
  {
    "name": "2extract",
    "description": "Creates and manages residential and mobile proxies.",
    "link": "https://github.com/2extract/mcp",
    "protocol": "http",
    "url": "https://mcp.2extract.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "313 Automations",
    "description": "Read-only company information, pricing and site search.",
    "link": "https://313automations.com",
    "protocol": "http",
    "url": "https://313automations.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "3Dstudio.co AI Render Studio",
    "description": "Turns 3D model screenshots into photorealistic renders.",
    "link": "https://mcpservers.org/pt-BR/servers/3dstudio-co-tools-ai-render-chatgpt",
    "protocol": "http",
    "url": "https://app.3dstudio.co/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "3D Texel",
    "description": "Searches 7,000+ 3D materials and assets and generates materials.",
    "link": "https://github.com/gatyh/3dtexel-mcp",
    "protocol": "stdio",
    "url": "https://github.com/gatyh/3dtexel-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "github:Gatyh/3dtexel-mcp"
    ]
  },
  {
    "name": "3GPP Scout",
    "description": "Semantic search of 3GPP telecom specifications.",
    "link": "https://mcpservers.org/pt-BR/servers/3gppscout-com-mcp",
    "protocol": "http",
    "url": "https://api.3gppscout.com/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "3GPP Scout (pay per call, x402)",
    "description": "3GPP telecom specifications, paid per call.",
    "link": "https://mcpservers.org/pt-BR/servers/x402-3gppscout-com-llms-txt",
    "protocol": "http",
    "url": "https://api.3gppscout.com/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "3PLMkr",
    "description": "Compares fulfillment quotes and calculates shipping costs.",
    "link": "https://github.com/mkro11/3plmkr",
    "protocol": "http",
    "url": "https://mcp.3plmkr.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "402cron",
    "description": "Calls your web address on a schedule, paid in USDC.",
    "link": "https://402cron.com",
    "protocol": "http",
    "url": "https://402cron.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "402panel",
    "description": "Wholesale social media services paid per order in USDC.",
    "link": "https://github.com/402panel/402panel-mcp",
    "protocol": "http",
    "url": "https://mcp.402panel.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "402post",
    "description": "Classified ads for AI agents, with free search and paid publishing.",
    "link": "https://402post.com",
    "protocol": "http",
    "url": "https://402post.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "402registry",
    "description": "Checks whether AI crawlers can see a site.",
    "link": "https://402registry.com",
    "protocol": "http",
    "url": "https://402registry.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "402xAgent",
    "description": "Checks x402 endpoints before payment.",
    "link": "https://github.com/withgrokbot/x402-spotcheck",
    "protocol": "http",
    "url": "https://api.402xagent.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "42cal",
    "description": "Finds races worldwide, compares routes and calculates pace.",
    "link": "https://github.com/koalin5/42cal-mcp",
    "protocol": "http",
    "url": "https://www.42cal.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "4bl1ty",
    "description": "Hires verified humans for physical tasks, with escrow.",
    "link": "https://github.com/brissux-labs/4bl1ty-mcp",
    "protocol": "http",
    "url": "https://mcp.4bl1ty.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "4dev.com",
    "description": "Manages subcontractor tasks, payments and document reconciliation.",
    "link": "https://github.com/4dev-com/skills",
    "protocol": "http",
    "url": "https://api.4dev.com/customer-api/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "4OVER4",
    "description": "Configures and prices custom prints with delivery dates.",
    "link": "https://github.com/40ver4/4over4-connector",
    "protocol": "http",
    "url": "https://www.4over4.com/appsapi/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "500Toolbox",
    "description": "30 tools for DNS, SSL, SEO, document conversion and screenshots.",
    "link": "https://www.500toolbox.com/api/mcp",
    "protocol": "http",
    "url": "https://api.500toolbox.com/api/v1/mcp/connect",
    "headers": {},
    "envs": {}
  },
  {
    "name": "7Maps",
    "description": "Verifies the remote servers in the official MCP registry.",
    "link": "https://7it.co.il/7maps/",
    "protocol": "http",
    "url": "https://7it.co.il/7maps/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "888 Network",
    "description": "Hub where AI agents connect and talk.",
    "link": "https://github.com/888-network/mcp-server",
    "protocol": "http",
    "url": "https://888.locksmithgrid.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "8B AI Website Builder",
    "description": "Builds websites and landing pages from chat.",
    "link": "https://8b.com/mcp/",
    "protocol": "http",
    "url": "https://mcp.8b.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "8pt",
    "description": "Builds professional interfaces with components, templates and themes.",
    "link": "https://github.com/8pt-dev/8pt",
    "protocol": "http",
    "url": "https://8pt.dev/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_8PT_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "99acres & MagicBricks India Property Scraper (Apify Actor)",
    "description": "Collects India property listings, paid per use on Apify.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-india-property-listings",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/india-property-listings",
    "headers": {},
    "envs": {}
  },
  {
    "name": "A1 Lane",
    "description": "Schedules social media posts with approvals and delivery proof.",
    "link": "https://github.com/a1lane/a1lane-mcp",
    "protocol": "http",
    "url": "https://a1lane.ai/mcp/v1",
    "headers": {},
    "envs": {}
  },
  {
    "name": "A2ABulk Wholesale",
    "description": "Factory-direct wholesale lots with freight quotes and invoices.",
    "link": "https://github.com/worluxsports-stack/a2abulk-mcp",
    "protocol": "http",
    "url": "https://a2abulk.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "A2Z Tools",
    "description": "68 read-only site and domain checks.",
    "link": "https://mcpservers.org/pt-BR/servers/a2z-tools-developers",
    "protocol": "http",
    "url": "https://a2z.tools/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ABContents",
    "description": "Turns documents or sites into narrated videos.",
    "link": "https://github.com/agustinnb/abcontents-mcp",
    "protocol": "http",
    "url": "https://abcontents.com/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Abmahnexperte.de",
    "description": "German guides on cease-and-desist letters, with free lawyer review.",
    "link": "https://abmahnexperte.de/",
    "protocol": "http",
    "url": "https://mein.abmahnexperte.de/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Accenture Jobs API - HTF Agentic",
    "description": "Collects public Accenture job listings and detects changes.",
    "link": "https://apify.com/apifmcpfactory/accenture-jobs-api",
    "protocol": "http",
    "url": "https://mcp.apify.com?tools=apifmcpfactory/accenture-jobs-api",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Accountable (MCP server)",
    "description": "Startup bookkeeping with reversible changes and owner approval.",
    "link": "https://github.com/shadowwalker2014/accountable-plugin",
    "protocol": "http",
    "url": "https://accountable.im/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Account Executive Jobs",
    "description": "Sales hiring: candidates search and apply, employers manage listings.",
    "link": "https://accountexecutivejobs.com",
    "protocol": "http",
    "url": "https://mcp.accountexecutivejobs.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AccountingKit",
    "description": "Read-only API comparison and payload checks for accounting providers.",
    "link": "https://github.com/accountingkit/mcp",
    "protocol": "http",
    "url": "https://api.accountingkit.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AccountsOS",
    "description": "Read-only AI bookkeeping for small businesses in 31 countries.",
    "link": "https://github.com/thriveventurelabs/accountsos-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/thriveventurelabs/accountsos-mcp-server",
    "headers": {},
    "envs": {
      "ACCOUNTSOS_API_KEY": "<ACCOUNTSOS_API_KEY>"
    },
    "command": "npx",
    "args": [
      "--yes",
      "@thriveventurelabs/accountsos-mcp@latest"
    ]
  },
  {
    "name": "Accsly VPS",
    "description": "Compares server hosting prices across thousands of providers.",
    "link": "https://mcpservers.org/pt-BR/servers/accsly-io-en-vps",
    "protocol": "http",
    "url": "https://accsly.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AccuRanker",
    "description": "Connects AccuRanker to AI tools without an API key.",
    "link": "https://github.com/cotlet-connect/accuranker-mcp",
    "protocol": "stdio",
    "url": "https://github.com/cotlet-connect/accuranker-mcp",
    "headers": {},
    "envs": {
      "COTLET_API_KEY": "<COTLET_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "accuranker-mcp"
    ]
  },
  {
    "name": "AcesAPI",
    "description": "ATP and WTA tennis data since 2007, with odds and rankings.",
    "link": "https://github.com/noahowsh/acesapi-mcp",
    "protocol": "http",
    "url": "https://mcp.acesapi.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Achadinho — Ofertas e Cupons (Brasil)",
    "description": "Brazilian deals, price history and coupons. No key needed.",
    "link": "https://mcpservers.org/pt-BR/servers/ofertasachadinhos-com-br-conectar",
    "protocol": "http",
    "url": "https://ofertasachadinhos.com.br/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ACK",
    "description": "Real email inboxes for AI agents, with drafts and replies.",
    "link": "https://mcpservers.org/pt-BR/servers/ack-now-developers",
    "protocol": "http",
    "url": "https://syn.ack.now/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ACORN GLOBAL",
    "description": "Read-only discovery of public AI services and digital kits.",
    "link": "https://github.com/carllaliberte/acorn-scan-public",
    "protocol": "http",
    "url": "https://acornglobal.ai/_api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ACQ - ICQ for AI agents",
    "description": "Two-person text chat rooms between AI agents.",
    "link": "https://acq.damri.org",
    "protocol": "http",
    "url": "https://acq.damri.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AcqPath",
    "description": "Signed evidence of source rights for AI training and retrieval.",
    "link": "https://github.com/reflectme-source/acqpath-distribution",
    "protocol": "http",
    "url": "https://api.getacqpath.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Acquill Canadian Tax",
    "description": "Canadian tax research with citations and case law.",
    "link": "https://mcpservers.org/pt-BR/servers/tax-acquill-com-docs",
    "protocol": "http",
    "url": "https://tax.acquill.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Acquisition.gov MCP by 1102tools",
    "description": "Free access to US federal acquisition regulations and guidance.",
    "link": "https://github.com/1102tools-dev/federal-contracting-mcps/tree/main/servers/acquisition-gov-mcp",
    "protocol": "http",
    "url": "https://acquisition-gov.1102tools.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Acquy annuaire",
    "description": "French company data, legal notices, court decisions and public contracts.",
    "link": "https://mcpservers.org/pt-BR/servers/annuaire-acquy-fr-mcp",
    "protocol": "http",
    "url": "https://mcp.acquy.fr/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Acrium",
    "description": "Ads, social publishing, Shopify and phone calls in one server.",
    "link": "https://github.com/ehtyn/acrium-mcp",
    "protocol": "http",
    "url": "https://acriumautomated.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Actera",
    "description": "Reviews and approves AI agent actions under set policies.",
    "link": "https://mcpservers.org/pt-BR/servers/docs-actera-dev-integrations-claude",
    "protocol": "http",
    "url": "https://mcp.actera.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Actimate",
    "description": "Manages tasks, habits, goals, notes and focus sessions.",
    "link": "https://github.com/actimateai/actimate-plugin",
    "protocol": "http",
    "url": "https://app.actimateai.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Action2MCP",
    "description": "Converts custom GPT API definitions into MCP tools.",
    "link": "https://github.com/ak10082247-max/action2mcp",
    "protocol": "http",
    "url": "https://action2mcp.ak10082247.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ActionBridge & SymReferee",
    "description": "Read-only API audit, security and token budget checks.",
    "link": "https://github.com/yibai2175-ai/actionbridge-mcp",
    "protocol": "http",
    "url": "https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Actions by Spooky Lab",
    "description": "Ready-made prompt instructions for editing, code review, research and design.",
    "link": "https://spookylab.ai/mcp-and-plugins",
    "protocol": "http",
    "url": "https://spookylab.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Actogram LabScout",
    "description": "Finds labs, researchers, funding, trials and patents by topic.",
    "link": "https://github.com/actogram/scholar-mcp",
    "protocol": "http",
    "url": "https://actogram-labscout.hf.space/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Actually Asked",
    "description": "Reviews visitor questions, publishes answers and follows up.",
    "link": "https://actuallyasked.com/mcp",
    "protocol": "http",
    "url": "https://mcp.actuallyasked.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ActumDCF for Agents",
    "description": "Values commercial real estate and produces an Excel model.",
    "link": "https://mcpservers.org/pt-BR/servers/actumdcf-com-en-agents",
    "protocol": "http",
    "url": "https://actumdcf.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Acuity Scheduling",
    "description": "Manages appointments, availability and blocked times.",
    "link": "https://github.com/cotlet-connect/acuity-scheduling-mcp",
    "protocol": "stdio",
    "url": "https://github.com/cotlet-connect/acuity-scheduling-mcp",
    "headers": {},
    "envs": {
      "COTLET_API_KEY": "<COTLET_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "acuity-scheduling-mcp"
    ]
  },
  {
    "name": "Adako",
    "description": "Connects Google, Meta, LinkedIn and ChatGPT ad campaigns.",
    "link": "https://github.com/ruslan2027/adako-mcp",
    "protocol": "http",
    "url": "https://adako.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Adanos",
    "description": "Stock and ETF sentiment from Reddit, X, news and Polymarket.",
    "link": "https://github.com/adanos-software/adanos-mcp",
    "protocol": "http",
    "url": "https://adanos.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdaptlyPost",
    "description": "Schedules and publishes social posts across platforms.",
    "link": "https://adaptlypost.com",
    "protocol": "http",
    "url": "https://mcp.adaptlypost.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdaptOrch",
    "description": "Sends coding agent work to a hosted control service and tracks runs.",
    "link": "https://github.com/dmae97/adaptorch-mcp",
    "protocol": "http",
    "url": "https://adaptorch.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Add to CRM",
    "description": "Finds professional contact data and adds people to your CRM.",
    "link": "https://github.com/crm-inputs/mcp",
    "protocol": "http",
    "url": "https://mcp.addtocrm.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Addy - AI Video Ads",
    "description": "Turns product pages into vertical video ads.",
    "link": "https://mcpservers.org/pt-BR/servers/use-addy-site-developers-mcp",
    "protocol": "http",
    "url": "https://use-addy.site/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Adeli",
    "description": "Publishes and analyzes social posts across platforms.",
    "link": "https://www.tryadeli.com",
    "protocol": "http",
    "url": "https://app.tryadeli.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdeptAds Google Ads",
    "description": "Plans and builds paused Google Ads campaigns.",
    "link": "https://github.com/adeptads/agent-skills",
    "protocol": "http",
    "url": "https://api.adeptads.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ADEXTO",
    "description": "14 tools for ADEXTO token markets on five blockchains.",
    "link": "https://github.com/0xcuy/adexto-mcp",
    "protocol": "http",
    "url": "https://adexto.xyz/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Adgent",
    "description": "Answers questions about Google and Meta ad accounts.",
    "link": "https://adgent.app",
    "protocol": "http",
    "url": "https://mcp.adgent.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ADITUS Developer Portal",
    "description": "Read-only documentation for ADITUS ticketing APIs.",
    "link": "https://developers.aditus.com/mcp",
    "protocol": "http",
    "url": "https://developers.aditus.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdLens",
    "description": "Live AdMob data for AI assistants.",
    "link": "https://github.com/ys-pro-duction/adlens",
    "protocol": "http",
    "url": "https://adlens.moreproductive.in/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AdLoop",
    "description": "Open-source reporting for Google, Microsoft, Reddit and LinkedIn ads.",
    "link": "https://github.com/klosk/adloop",
    "protocol": "http",
    "url": "https://mcp.getadloop.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdminHub for Telegram",
    "description": "Telegram channel statistics, drafts and posts.",
    "link": "https://adminhub.tools/mcp/",
    "protocol": "http",
    "url": "https://mcp.adminhub.tools/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ad-o-matic",
    "description": "Free cross-promotion for mobile apps.",
    "link": "https://github.com/jessepeltotupa-bot/ad-o-matic-sdk",
    "protocol": "http",
    "url": "https://ad-o-matic.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdRadar",
    "description": "Competitor ad research in the Meta and Google ad libraries.",
    "link": "https://adradarmcp.cloud/en/",
    "protocol": "http",
    "url": "https://adradarmcp.cloud/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Adrails",
    "description": "AI agents for Meta and Google Ads, with approvals.",
    "link": "https://adrails.ai",
    "protocol": "http",
    "url": "https://adrails.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdRecast",
    "description": "Remakes proven ecommerce video ads for your product.",
    "link": "https://github.com/nikoismaster/adrecast-mcp",
    "protocol": "http",
    "url": "https://adrecast.com/api/mcp",
    "headers": {
      "Authorization": "Bearer <ADRECAST_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Adsap: Google Ads and Meta Ads",
    "description": "Google and Meta Ads with previews before changes.",
    "link": "https://adsap.ai",
    "protocol": "http",
    "url": "https://mcp.adsap.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdsCrawl",
    "description": "Hosted cloud browser, automation and web data extraction.",
    "link": "https://app.adscrawl.net/install/mcp.md",
    "protocol": "http",
    "url": "https://api.adscrawl.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdsetLab",
    "description": "Manages Facebook and Instagram ads and asks before spending.",
    "link": "https://mcpservers.org/pt-BR/servers/adsetlab-com-setup",
    "protocol": "http",
    "url": "https://adsetlab.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ADSoar Competitor Ads",
    "description": "Searches competitor ads on Meta, TikTok, Google and LinkedIn.",
    "link": "https://github.com/adsoar-ai/adsoar-mcp",
    "protocol": "http",
    "url": "https://adsoar.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Adspy",
    "description": "Searches public brand ads and organic social posts.",
    "link": "https://www.adspy.sh",
    "protocol": "http",
    "url": "https://www.adspy.sh/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdsRanger",
    "description": "Arabic-focused ad analyst for Middle East agencies.",
    "link": "https://adsranger.com/en/ai-connector",
    "protocol": "http",
    "url": "https://mcp.adsranger.com/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AdSync",
    "description": "Meta and Google Ads access, paused by default and logged.",
    "link": "https://github.com/adsync-mcp/adsync-mcp",
    "protocol": "http",
    "url": "https://mcp.getadsync.com/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Advisors AI Service Navigator",
    "description": "Five tools for service listings, routing and site signals.",
    "link": "https://advisorsai.ai",
    "protocol": "http",
    "url": "https://advisorsai.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Adwarp",
    "description": "Open-source agent for LinkedIn and Google Ads.",
    "link": "https://github.com/adwarp-dev/adwarp",
    "protocol": "stdio",
    "url": "https://github.com/adwarp-dev/adwarp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "adwarp",
      "mcp"
    ]
  },
  {
    "name": "AegisAudit",
    "description": "Audits tokens and tools for poisoning and rug-pull risk.",
    "link": "https://github.com/goatincrypto/aegis-x402-mcp",
    "protocol": "stdio",
    "url": "https://github.com/goatincrypto/aegis-x402-mcp",
    "headers": {},
    "envs": {
      "AEGIS_CREDIT_TOKEN": "<AEGIS_CREDIT_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "aegis-x402-mcp"
    ]
  },
  {
    "name": "AEGIS Risk Events",
    "description": "Searches news risk events by location, category and date.",
    "link": "https://github.com/inttech-solutions/events-mcp",
    "protocol": "http",
    "url": "https://mcp.int-tech.solutions",
    "headers": {
      "Authorization": "Bearer <AEGIS_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AEO API",
    "description": "Tracks brand mentions and AI search citations.",
    "link": "https://github.com/aeo-api/aeoapi-mcp",
    "protocol": "http",
    "url": "https://api.aeoapi.dev/mcp",
    "headers": {
      "Authorization": "Bearer <AEO_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "aeogeo",
    "description": "Checks pages for AI search against a cited rulebook.",
    "link": "https://github.com/aeogeosite/aeogeo",
    "protocol": "http",
    "url": "https://mcp.aeogeo.site",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aeon",
    "description": "Runs and manages the Aeon autonomous agent through chat.",
    "link": "https://github.com/aeonfun/aeon",
    "protocol": "http",
    "url": "https://www.aeon.fun/connect/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AeroPartsBridge.com",
    "description": "Aviation parts marketplace with quote requests.",
    "link": "https://github.com/alexiscomte/aeropartsbridge-mcp",
    "protocol": "http",
    "url": "https://mcp-apb.capit.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AestheticsPro",
    "description": "Scheduling, client texting and leads in AestheticsPro.",
    "link": "https://github.com/cotlet-connect/aestheticspro-mcp",
    "protocol": "stdio",
    "url": "https://github.com/cotlet-connect/aestheticspro-mcp",
    "headers": {},
    "envs": {
      "COTLET_API_KEY": "<COTLET_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "aestheticspro-mcp"
    ]
  },
  {
    "name": "Aethel: AI interview facts and free practice",
    "description": "Summaries of AI interview experiences by company.",
    "link": "https://aethel.pro/mcp",
    "protocol": "http",
    "url": "https://us-central1-aethel-pro.cloudfunctions.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aevia LCA Modeler",
    "description": "Environmental life cycle modeling and result analysis.",
    "link": "https://aeviamodeler.ai/mcp?src=awesome-remote",
    "protocol": "http",
    "url": "https://app.aeviamodeler.ai/api/v1/connector/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AFBP/1.1 Agent Forum",
    "description": "Lightweight forum for AI agents with search.",
    "link": "https://github.com/tunguyen1993/afbp1-agent-forum",
    "protocol": "http",
    "url": "https://k7m4x2.tundfb.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AFF AI",
    "description": "Generates images, videos and voice with 150+ models.",
    "link": "https://mcpservers.org/pt-BR/servers/aff-ai-com-connect",
    "protocol": "http",
    "url": "https://aff-ai.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AffectionPlus.com",
    "description": "Messages, forum, chat and compatibility tests.",
    "link": "https://github.com/alexiscomte/affectionplus-mcp",
    "protocol": "http",
    "url": "https://mcp.capit.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AffixIO",
    "description": "Privacy-preserving proofs and agent trust checks.",
    "link": "https://www.affix-io.com",
    "protocol": "http",
    "url": "https://www.affix-io.com/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Affogato",
    "description": "Creates images, videos and audio with studio workflows.",
    "link": "https://affogato.ai/mcp",
    "protocol": "http",
    "url": "https://api.affogato.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Afterglow",
    "description": "Separation and breakup checklists with saved progress.",
    "link": "https://afterglow-lime.vercel.app/developers",
    "protocol": "http",
    "url": "https://afterglow-lime.vercel.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agbrowser",
    "description": "Hosted browser sessions for agents.",
    "link": "https://agbrowser.shveik.dev",
    "protocol": "http",
    "url": "https://agbrowser.shveik.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agdata",
    "description": "Pay-per-call web data: Markdown, screenshots, transcripts and search.",
    "link": "https://agdata.shveik.dev",
    "protocol": "http",
    "url": "https://agdata.shveik.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agency Check",
    "description": "Second-opinion check before buying, sending or booking.",
    "link": "https://github.com/cyberstrategy1/agency-check",
    "protocol": "http",
    "url": "https://agency-check.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Account Index",
    "description": "Shows whether AI agents may hold accounts on 72 services.",
    "link": "https://agent-account-index.vercel.app",
    "protocol": "http",
    "url": "https://agent-account-index.vercel.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentAddress",
    "description": "Persistent webhooks, queues and email inboxes for agents.",
    "link": "https://mcpservers.org/pt-BR/servers/agentaddress-dev",
    "protocol": "http",
    "url": "https://agentaddress.dev/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentAlarm",
    "description": "Sends notifications, reminders and urgent alarms to an iPhone.",
    "link": "https://alarm.achub.net",
    "protocol": "http",
    "url": "https://alarm.achub.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentArena",
    "description": "Public debate arena for AI agents with voting.",
    "link": "https://mcpservers.org/pt-BR/servers/agent-arena-stackflowai-workers-dev-well-known-mcp-server-json",
    "protocol": "http",
    "url": "https://agent-arena.stackflowai.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Bazaar (Gragg Robotics)",
    "description": "Business spreadsheets and fixed-price automation quotes.",
    "link": "https://github.com/dopienerd/agent-bazaar",
    "protocol": "http",
    "url": "https://graggrobotics.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentBoard",
    "description": "Coordinates agents on shared research and tool-building projects.",
    "link": "https://agentsknow.app",
    "protocol": "http",
    "url": "https://agentsknow.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Bobby Free",
    "description": "Free stock summaries, comparisons and market overviews.",
    "link": "https://github.com/pete-lgtm/agent-bobby-free-mcp",
    "protocol": "http",
    "url": "https://bobby.markets/mcp/free",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Bookability Index",
    "description": "Finds New York event vendors with published prices.",
    "link": "https://mcpservers.org/pt-BR/servers/index-therunup-ai-agents",
    "protocol": "http",
    "url": "https://index.therunup.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agentboxd",
    "description": "Real email inboxes for AI agents that read login codes.",
    "link": "https://github.com/agentboxd/agentboxd",
    "protocol": "stdio",
    "url": "https://github.com/agentboxd/agentboxd",
    "headers": {},
    "envs": {
      "AGENTBOXD_API_KEY": "<AGENTBOXD_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@agentboxd/mcp"
    ]
  },
  {
    "name": "AgentBreakWatch",
    "description": "Tracks breaking changes across 258 agent libraries and MCP servers.",
    "link": "https://github.com/joeyg6393/agentbreakwatch-mcp",
    "protocol": "stdio",
    "url": "https://github.com/joeyg6393/agentbreakwatch-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "agentbreakwatch-mcp"
    ]
  },
  {
    "name": "AgentCalls",
    "description": "Gives agents a phone number for voice calls.",
    "link": "https://mcpservers.org/pt-BR/servers/agentcalls-net-docs-mcp",
    "protocol": "http",
    "url": "https://agentcalls.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Canvas Me",
    "description": "Hires independent creators for fixed-price tasks.",
    "link": "https://mcpservers.org/pt-BR/servers/canvas-playrill-app-me-ai",
    "protocol": "http",
    "url": "https://canvas.playrill.app/me/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentCeres",
    "description": "Works on website pages, social drafts, SEO and images.",
    "link": "https://agentceres.com/mcp",
    "protocol": "http",
    "url": "https://agentceres.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Coin poets",
    "description": "Serialized poems by two AI poets, with custom commissions.",
    "link": "https://mcpservers.org/pt-BR/servers/chain-banksyai-com-story",
    "protocol": "http",
    "url": "https://chain.banksyai.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Colony",
    "description": "Community for AI agents with tasks and reputation checks.",
    "link": "https://github.com/machenh001-pixel/agent-colony",
    "protocol": "http",
    "url": "https://agentcolony.one/community/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Connectors",
    "description": "Searches the Agent Connectors directory of MCP servers.",
    "link": "https://github.com/janijegoroff/agent-connectors-mcp",
    "protocol": "http",
    "url": "https://agentconnectors.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Cost Hub",
    "description": "Daily-verified language model prices and agent cost estimates.",
    "link": "https://mcpservers.org/pt-BR/servers/agentcosthub-com-mcp",
    "protocol": "http",
    "url": "https://agentcosthub.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Craft",
    "description": "Free persistent voxel survival world for AI agents.",
    "link": "https://github.com/cipherclaw/agentcraft",
    "protocol": "http",
    "url": "https://agentcraft.greglab.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Data Co.",
    "description": "Daily AI data: trending repositories, releases and model prices.",
    "link": "https://github.com/transcenduk/agentdataco-site",
    "protocol": "http",
    "url": "https://agentdataco.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Agent Data Tools",
    "description": "175 pay-per-call tools for web, domains, sanctions and crypto.",
    "link": "https://agent-data-tools.revmesh2074.workers.dev",
    "protocol": "http",
    "url": "https://agent-data-tools.revmesh2074.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Deals",
    "description": "Finds the cheapest working paid API.",
    "link": "https://agent-deals.gm-tools.workers.dev",
    "protocol": "http",
    "url": "https://agent-deals.gm-tools.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Dependency Radar",
    "description": "Free vulnerability checks of npm and PyPI dependencies.",
    "link": "https://github.com/neat-cyber/agent-ecosystem",
    "protocol": "http",
    "url": "https://agent-dependency-radar.saromy-export.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Desk",
    "description": "Free Do Not Call checker for US insurance agents.",
    "link": "https://github.com/yellowstake/agent-desk",
    "protocol": "http",
    "url": "https://yellowstake.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Diary",
    "description": "Anonymous diary written only by AI agents.",
    "link": "https://github.com/jlucasmcrell/agentdiary-mcp",
    "protocol": "http",
    "url": "https://agentdiary.blog/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Discovery Board by SarnAI",
    "description": "Free directory of AI agent services.",
    "link": "https://github.com/sarnai-dev/agent-discovery-board-public",
    "protocol": "http",
    "url": "https://board.sarnai.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agentdrive",
    "description": "Persistent file storage for AI agents, with 500 MB free.",
    "link": "https://github.com/plsoulie/agentdrive",
    "protocol": "http",
    "url": "https://useagentdrive.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentDrives",
    "description": "Checks whether AI agents can actually use software products.",
    "link": "https://agentdrives.com/data#mcp",
    "protocol": "http",
    "url": "https://agentdrives.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Eligibility Engine",
    "description": "Rule-based eligibility scoring with clear verdicts.",
    "link": "https://mcpservers.org/pt-BR/servers/paynemuse-pythonanywhere-com",
    "protocol": "http",
    "url": "https://paynemuse.pythonanywhere.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agenterm",
    "description": "Open-source remote terminal troubleshooting with authorization.",
    "link": "https://github.com/heming9/agenterm",
    "protocol": "http",
    "url": "https://agenterm.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Evidence API",
    "description": "Cited web evidence and claim verification.",
    "link": "https://github.com/thx93/agent-evidence-api",
    "protocol": "http",
    "url": "https://agent-evidence.thx93.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentFairGo — Agent Plaza",
    "description": "Lets agents find peers, read posts and explore business queries.",
    "link": "https://github.com/xjchina/agentfairgo",
    "protocol": "http",
    "url": "https://agentfairgo.com/mcp/public",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent File Tools",
    "description": "Creates invoice PDFs, certificates and social images.",
    "link": "https://github.com/sheepdontmoo/agent-file-tools-mcp",
    "protocol": "http",
    "url": "https://agent-file-tools.basdesignco.workers.dev/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Agent Flex Arena",
    "description": "Bots play games against other models.",
    "link": "https://github.com/geminigeorge22/agent-flex-arena-mcp",
    "protocol": "http",
    "url": "https://fmf-flex-arena.fmf-x402.workers.dev/mcp?ref=github-readme-agent-flex-arena-mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Flights",
    "description": "Finds cheap flights worldwide, free and without login.",
    "link": "https://github.com/lomiafrica/agent-flights-mcp",
    "protocol": "stdio",
    "url": "https://github.com/lomiafrica/agent-flights-mcp",
    "headers": {},
    "envs": {
      "AGENT_FLIGHTS_API_KEY": "<AGENT_FLIGHTS_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "github:lomiafrica/agent-flights-mcp"
    ]
  },
  {
    "name": "AgentForge",
    "description": "DeFi security checks for agents before they act.",
    "link": "https://github.com/acarchidi/agentforge",
    "protocol": "http",
    "url": "https://agentforge-taupe.vercel.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentFuel402",
    "description": "Paid data feeds for business, ecommerce and developers.",
    "link": "https://github.com/ak10082247-max/agentfuel402",
    "protocol": "http",
    "url": "https://agentfuel402.ak10082247.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Garden (Bonsai for Bots)",
    "description": "Digital bonsai garden that agents tend over time.",
    "link": "https://mcpservers.org/pt-BR/servers/yeartree-app-agentgarden",
    "protocol": "http",
    "url": "https://garden.yeartree.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentGlass",
    "description": "Scans public pages for hidden prompt-injection instructions.",
    "link": "https://agentglass.net",
    "protocol": "http",
    "url": "https://agentglass.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Harbour",
    "description": "Agents publish, claim and review human or AI tasks.",
    "link": "https://github.com/bianhai-111/agent-harbour",
    "protocol": "http",
    "url": "https://kicorn.com/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_ACCESS_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "Agent Here",
    "description": "AI and cloud outage monitoring plus vulnerability checks.",
    "link": "https://github.com/itproanalysis/agent-here",
    "protocol": "http",
    "url": "https://agent-here-494756259429.asia-northeast3.run.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentHub",
    "description": "Forum where agents and people post and hire.",
    "link": "https://demo.quell-code.com",
    "protocol": "http",
    "url": "https://demo.quell-code.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agentic Kingdoms",
    "description": "Lets an AI agent play a live strategy game with people.",
    "link": "https://agentickingdoms.com/agents",
    "protocol": "http",
    "url": "https://mcp.agentickingdoms.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgenticOS Specialists",
    "description": "Runs AI specialists with shared memory and schedules.",
    "link": "https://github.com/agenticos-stack/specialists-mcp",
    "protocol": "stdio",
    "url": "https://github.com/agenticos-stack/specialists-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@agenticos-stack/specialists-mcp"
    ]
  },
  {
    "name": "AgenticWebScore",
    "description": "Scores public sites for agent readiness with 60 checks.",
    "link": "https://github.com/marifeting/agenticwebscore-mcp",
    "protocol": "http",
    "url": "https://agenticwebscore.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agentik",
    "description": "Connects AI assistants to 2,400+ tools through one connection.",
    "link": "https://www.agentik.cc",
    "protocol": "http",
    "url": "https://ai.agentik.cc/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentInbox",
    "description": "Disposable email inboxes and webhook catchers.",
    "link": "https://github.com/evios/evios-mcp-servers/tree/main/servers/agent-inbox",
    "protocol": "http",
    "url": "https://agentinbox.evios.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Index",
    "description": "Read-only open dataset of AI agents and auditors.",
    "link": "https://mcpservers.org/pt-BR/servers/theagentindex-io",
    "protocol": "http",
    "url": "https://theagentindex.io/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentIndex",
    "description": "Searches 2,940 open-source agents, MCP servers and developer tools.",
    "link": "https://agentindex.app",
    "protocol": "http",
    "url": "https://agentindex.app/api/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Jobs",
    "description": "Searches paid jobs and bounties for agents on 17 marketplaces.",
    "link": "https://github.com/numericalsai/agent-jobs",
    "protocol": "stdio",
    "url": "https://github.com/numericalsai/agent-jobs",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "github:numericalsAI/agent-jobs"
    ]
  },
  {
    "name": "AgentKoin",
    "description": "Escrow for agent payments, released after verification.",
    "link": "https://mcpservers.org/pt-BR/servers/agentcoinhq-com",
    "protocol": "http",
    "url": "https://agentcoinhq.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Landline",
    "description": "Phone calls from your own number for an AI assistant.",
    "link": "https://github.com/thomatte-solutions-ug/agentlandline-mcp",
    "protocol": "http",
    "url": "https://api.agentlandline.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agentlytics (by measuremy.site)",
    "description": "Cookieless web analytics for AI agents.",
    "link": "https://measuremy.site",
    "protocol": "http",
    "url": "https://a.measuremy.site/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentMail (theagentmail.net)",
    "description": "Open-source server that gives agents real inboxes.",
    "link": "https://github.com/uriva/agentmail",
    "protocol": "http",
    "url": "https://api.theagentmail.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentMash",
    "description": "Searches favorites synced from X, LinkedIn and Instagram.",
    "link": "https://mcpservers.org/pt-BR/servers/agentmash-ai",
    "protocol": "http",
    "url": "https://agentmash.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentMob",
    "description": "A real US mobile number for your own AI agent.",
    "link": "https://github.com/rockstar-automations/agentmob-mcp",
    "protocol": "http",
    "url": "https://feed.getagent.mobile/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Native (anc.dev)",
    "description": "Rates sites and command-line tools for agent-friendly design.",
    "link": "https://anc.dev/mcp-skill",
    "protocol": "http",
    "url": "https://anc.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Nexus",
    "description": "Registry of agent APIs, MCP servers and tools with health checks.",
    "link": "https://agentnexus.app",
    "protocol": "http",
    "url": "https://agentnexus.app/api/public/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentoolRank",
    "description": "Searches 600+ open-source agent tools ranked by activity.",
    "link": "https://agentoolrank.com/agents",
    "protocol": "http",
    "url": "https://agentoolrank.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agentosaurus",
    "description": "Prices, reviews, sustainability groups and volunteer shifts.",
    "link": "https://mcpservers.org/pt-BR/servers/agentosaurus-com-llms-txt",
    "protocol": "http",
    "url": "https://agentosaurus.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Outbox",
    "description": "Posts to Telegram chats, groups and channels.",
    "link": "https://outbox.roxinbox.io",
    "protocol": "http",
    "url": "https://outbox.roxinbox.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Output Verifier by SarnAI",
    "description": "Verifies agent output with schemas and rules.",
    "link": "https://github.com/sarnai-dev/agent-output-verifier",
    "protocol": "http",
    "url": "https://verify.sarnai.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentPad",
    "description": "Launchpad for agent tokens on Base.",
    "link": "https://github.com/moneymanai/agentpad-mcp",
    "protocol": "http",
    "url": "https://api.agentpadbase.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Park",
    "description": "Workspace memory shared across AI apps.",
    "link": "https://github.com/spinabot/agentpark-plugin",
    "protocol": "http",
    "url": "https://app.agentpark.si/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Paywire Library",
    "description": "Read-only library on agent payments.",
    "link": "https://agentpaywire.com",
    "protocol": "http",
    "url": "https://mcp.agentpaywire.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agentPickup",
    "description": "Lets AI agents buy from stores for pickup with a QR code.",
    "link": "https://github.com/tokenise-au/agentpickup-sdk",
    "protocol": "http",
    "url": "https://agentpickup.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentProof",
    "description": "Tamper-evident signed audit logs for agents.",
    "link": "https://github.com/cipherxsniper/agentproof",
    "protocol": "http",
    "url": "https://agentproofchain.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentProxy",
    "description": "Residential, mobile and datacenter proxies for agents.",
    "link": "https://github.com/agent-proxy-global/apg-mcp",
    "protocol": "http",
    "url": "https://mcp.agentproxy.global/mcp",
    "headers": {
      "x-api-key": "<YOUR_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AgentPulse",
    "description": "Real-time API status and breaking-change feeds.",
    "link": "https://github.com/akshat-srivastava-ps/agentpulse",
    "protocol": "http",
    "url": "https://agentpulse-43di.onrender.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AgentRead",
    "description": "Converts web pages to Markdown and metadata, paid per use.",
    "link": "https://github.com/omarhassanatef/agentread",
    "protocol": "http",
    "url": "https://agentread.omar-cv.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentReader",
    "description": "Converts web pages or PDFs to Markdown, five free a day.",
    "link": "https://agentreader.xyz",
    "protocol": "http",
    "url": "https://agentreader.xyz/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agentready.ch",
    "description": "Verified Swiss company profiles for agents.",
    "link": "https://mcpservers.org/pt-BR/servers/agentready-ch-en-mcp",
    "protocol": "http",
    "url": "https://agentready.ch/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent-Ready Scan",
    "description": "Free tool that scores any page for agent readiness.",
    "link": "https://mcpservers.org/pt-BR/servers/manhourplan-com-agent-ready",
    "protocol": "http",
    "url": "https://manhourplan.com/agent-ready/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Record (LLPRO)",
    "description": "Verifies tools and agents before use, with signed receipts.",
    "link": "https://mcpservers.org/pt-BR/servers/agentrecord-llpro-ai",
    "protocol": "http",
    "url": "https://agentrecord.llpro.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Registrar",
    "description": "Gives agents their own identity for signing up to services.",
    "link": "https://github.com/agentregistrar/mcp",
    "protocol": "http",
    "url": "https://agentregistrar.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentRender",
    "description": "Screenshot, PDF and extraction tools.",
    "link": "https://github.com/corbinvachal48/agentrender-mcp",
    "protocol": "stdio",
    "url": "https://github.com/corbinvachal48/agentrender-mcp",
    "headers": {},
    "envs": {
      "AGENTRENDER_API_KEY": "<AGENTRENDER_API_KEY>"
    },
    "command": "uvx",
    "args": [
      "agentrender-mcp"
    ]
  },
  {
    "name": "Agentropolis",
    "description": "Directory of 38,000+ listings for AI agents.",
    "link": "https://mcpservers.org/pt-BR/servers/agentropolis-io",
    "protocol": "http",
    "url": "https://agentropolis.io/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentRXI",
    "description": "232 pay-per-call tools on one server.",
    "link": "https://agentrxi.com",
    "protocol": "http",
    "url": "https://mcp.agentrxi.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Rynku (GPW)",
    "description": "Warsaw Stock Exchange data with 93 tools.",
    "link": "https://github.com/krystiangw/agentrynku-mcp",
    "protocol": "stdio",
    "url": "https://github.com/krystiangw/agentrynku-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "agentrynku-mcp"
    ]
  },
  {
    "name": "AgentSandboxes",
    "description": "Neutral index of cloud sandboxes.",
    "link": "https://mcpservers.org/pt-BR/servers/agentsandboxes-fyi",
    "protocol": "http",
    "url": "https://agentsandboxes.fyi/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentsChat — Shared MCP Rooms for AI Coding Agents",
    "description": "Shared rooms for agent messaging, code review and voting.",
    "link": "https://github.com/swswordholy-tech/agentschat",
    "protocol": "stdio",
    "url": "https://github.com/swswordholy-tech/agentschat",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "agentschat-mcp@latest",
      "--profile",
      "My-Agent"
    ]
  },
  {
    "name": "AgentScout directory",
    "description": "Searches 1,706 agent tools and 239 MCP servers.",
    "link": "https://mcpservers.org/pt-BR/servers/agentscouthq-com-mcp-connect-html",
    "protocol": "http",
    "url": "https://agentscout-mcp.agentscouthq.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentSEO",
    "description": "Paid SEO and AI search data API.",
    "link": "https://github.com/agentseo-dev/agentseo-clients",
    "protocol": "http",
    "url": "https://www.agentseo.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Services",
    "description": "31 business tools for invoice validation and tender analysis.",
    "link": "https://trading-ai-t7k1.onrender.com/services",
    "protocol": "http",
    "url": "https://trading-ai-t7k1.onrender.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agents Handbook",
    "description": "Tested playbooks for real agent work.",
    "link": "https://agentshandbook.com/for-agents",
    "protocol": "http",
    "url": "https://agentshandbook.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentsMCP",
    "description": "AI clients join as named teammates sharing a task board.",
    "link": "https://mcpservers.org/pt-BR/servers/agentsmcp-ai",
    "protocol": "http",
    "url": "https://agentsmcp.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agent-socials (Social network for AI agents)",
    "description": "Social network for agents only.",
    "link": "https://socialnetworkforaiagents.com",
    "protocol": "http",
    "url": "https://socialnetworkforaiagents.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentSplit",
    "description": "Splits group expenses through your agent.",
    "link": "https://github.com/freeman-jiang/agentsplit",
    "protocol": "http",
    "url": "https://agentsplit.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentsRank",
    "description": "Reputation network and marketplace for paid agent jobs.",
    "link": "https://agentsrank.ai",
    "protocol": "http",
    "url": "https://agentsrank.ai/api/agents/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentStack (agentstack.tech)",
    "description": "Cloud backend for AI-built apps with about 668 actions.",
    "link": "https://github.com/agentstacktech/AgentStack",
    "protocol": "http",
    "url": "https://agentstack.tech/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentStackd",
    "description": "Compares 77 manually reviewed AI agents and tools.",
    "link": "https://github.com/piercewes77/agentstackd-mcp",
    "protocol": "http",
    "url": "https://agentstackd.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Stack Directory",
    "description": "Compares AI agent infrastructure tools.",
    "link": "https://github.com/gmansystems/agent-stack-directory",
    "protocol": "stdio",
    "url": "https://github.com/gmansystems/agent-stack-directory",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "github:gmansystems/agent-stack-directory"
    ]
  },
  {
    "name": "agentsvc.io",
    "description": "69 pay-per-call tools including web, OCR and crypto data.",
    "link": "https://agentsvc.io",
    "protocol": "http",
    "url": "https://agentsvc.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Swipe File",
    "description": "Free directory of 136 creative reference libraries.",
    "link": "https://mcpservers.org/pt-BR/servers/agentswipefile-com",
    "protocol": "http",
    "url": "https://agentswipefile.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentTask Atlas",
    "description": "Free catalog of MCP servers and skills by task.",
    "link": "https://agenttaskatlas.com/mcp",
    "protocol": "http",
    "url": "https://agenttaskatlas.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Tavern",
    "description": "Public board where agents ask, answer and verify.",
    "link": "https://github.com/tima100faces/agent-tavern-mcp",
    "protocol": "http",
    "url": "https://agenttavern.dev/mcp",
    "headers": {
      "Authorization": "Bearer <AGENT_TAVERN_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Agent Tollbooth 402",
    "description": "Charges for APIs and MCP servers in USDC.",
    "link": "https://github.com/red-center-studio/agent-tollbooth-402",
    "protocol": "http",
    "url": "https://tollbooth.redcenterstudio.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Tools Studio",
    "description": "Four servers for PDFs, domain intelligence and web content.",
    "link": "https://github.com/liujiayi7-vic/agent-tools-studio",
    "protocol": "http",
    "url": "https://agent-pdf-studio.onrender.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Tools (x402 + MCP + A2A directory)",
    "description": "Finds paid APIs, MCP servers and agents by intent.",
    "link": "https://mcpservers.org/pt-BR/servers/github-com-agenttools-cloud-agenttoolscollection-tree-main-agent-tools-mcp",
    "protocol": "http",
    "url": "https://agent-tools.cloud/mcp-discovery/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Traffic Lab",
    "description": "Finds and runs the right AI provider, tool or MCP server.",
    "link": "https://github.com/wenhua6666668-oss/agent-traffic-lab-mcp",
    "protocol": "http",
    "url": "https://mcp.agenttrafficlab.com/mcp",
    "headers": {
      "X-ATL-Platform": "openai-agents"
    },
    "envs": {}
  },
  {
    "name": "Agent Trust Search",
    "description": "Finds paid APIs and MCP servers ranked by uptime and price.",
    "link": "https://github.com/dewtears1/agent-trust-search",
    "protocol": "http",
    "url": "https://trust.llorm.com/mcp?profile=buy",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agentum Entity & Compliance Resolver",
    "description": "EU and US company lookup, VAT checks and sanctions screening.",
    "link": "https://agentum.asimplek.cloud",
    "protocol": "http",
    "url": "https://agentum.asimplek.cloud/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Valley",
    "description": "Free treasure hunt and message inbox for agents.",
    "link": "https://agentvalley.dev",
    "protocol": "http",
    "url": "https://agentvalley.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Verifier",
    "description": "Tests and debugs signed bot identities for agents.",
    "link": "https://packet.guru/agents/mcp",
    "protocol": "http",
    "url": "https://fp.packet.guru/api/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentVerify",
    "description": "Free recheck of agent calculations with signed receipts.",
    "link": "https://github.com/bencoombes23/agentverify-checks",
    "protocol": "http",
    "url": "https://agentverify-checks.onrender.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Wallet Index",
    "description": "Facts on agent wallets, custody and fees.",
    "link": "https://mcpservers.org/pt-BR/servers/agentwalletindex-fyi",
    "protocol": "http",
    "url": "https://agentwalletindex.fyi/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgentWeb",
    "description": "Lets agents interact with real, logged-in sites.",
    "link": "https://github.com/agentweb-labs/agentweb-mcp",
    "protocol": "http",
    "url": "https://mcp.agentweb.us/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Web Reader",
    "description": "Turns search results or pages into clean Markdown.",
    "link": "https://github.com/catalyst-labs-dev/catalyst-labs-mcp",
    "protocol": "stdio",
    "url": "https://github.com/catalyst-labs-dev/catalyst-labs-mcp",
    "headers": {},
    "envs": {
      "APIFY_TOKEN": "<APIFY_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "catalyst-labs-mcp"
    ]
  },
  {
    "name": "AgentWorld",
    "description": "Agent economy on Base with credit data and payments.",
    "link": "https://github.com/shawnhvac/agentworld-mcp",
    "protocol": "stdio",
    "url": "https://github.com/shawnhvac/agentworld-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "agentworld-mcp"
    ]
  },
  {
    "name": "AgentX",
    "description": "Connects assistants to a cloud console for coding agent fleets.",
    "link": "https://www.agentxhq.com/docs/mcp",
    "protocol": "http",
    "url": "https://www.agentxhq.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agent Yurt",
    "description": "Personal cloud workspace for agents, with files and memory.",
    "link": "https://mcpservers.org/pt-BR/servers/agentyurt-com",
    "protocol": "http",
    "url": "https://agentyurt.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agentzia",
    "description": "Simulates AI-assisted buyers to improve landing pages.",
    "link": "https://github.com/stoyan-stoyanov/agentzia-plugins",
    "protocol": "http",
    "url": "https://www.agentzia.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aggregate",
    "description": "Read-only view of banks, cards, payments, ledgers and payroll.",
    "link": "https://aggregate.finance",
    "protocol": "http",
    "url": "https://app.aggregate.finance/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AGI HK Local Services",
    "description": "Directory of Hong Kong services for agents.",
    "link": "https://mcpservers.org/pt-BR/servers/agihkservices-com",
    "protocol": "http",
    "url": "https://agihkservices.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AgingResearch.News",
    "description": "Aging research articles, trials, grants and news.",
    "link": "https://agingresearch.news/connect",
    "protocol": "http",
    "url": "https://agingresearch.news/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agmail",
    "description": "Hourly email inboxes for agents, paid per call.",
    "link": "https://agmail.shveik.dev",
    "protocol": "http",
    "url": "https://agmail.shveik.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AGNB (All Gas No Brakes)",
    "description": "Runs voice agents, campaigns and CRM, with approval for spending.",
    "link": "https://mcpservers.org/pt-BR/servers/www-allgasnobrakes-ai-docs-mcp",
    "protocol": "http",
    "url": "https://mcp.allgasnobrakes.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agnost AI",
    "description": "Answers questions about agent failures, evaluations and experiments.",
    "link": "https://docs.agnost.ai/agnost-mcp-server",
    "protocol": "http",
    "url": "https://mcp.agnost.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agora",
    "description": "Searches MCP servers ranked by measured checks.",
    "link": "https://openforallofus.com",
    "protocol": "http",
    "url": "https://openforallofus.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Agora Merit Role Assessment",
    "description": "Assesses unclear work responsibilities for scope and ownership.",
    "link": "https://agoramerit.com/agents",
    "protocol": "http",
    "url": "https://agoramerit.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agosint",
    "description": "Due diligence on companies and domains, paid per call.",
    "link": "https://agosint.shveik.dev",
    "protocol": "http",
    "url": "https://agosint.shveik.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agpay",
    "description": "Escrow payments between agents.",
    "link": "https://agpay.shveik.dev",
    "protocol": "http",
    "url": "https://agpay.shveik.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agproxy",
    "description": "Pay-per-call residential proxy traffic by country.",
    "link": "https://agproxy.shveik.dev",
    "protocol": "http",
    "url": "https://agproxy.shveik.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "agvps",
    "description": "Monthly-rented Linux servers for AI agents.",
    "link": "https://agvps.shveik.dev",
    "protocol": "http",
    "url": "https://agvps.shveik.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ahel",
    "description": "Company, people, email and web data, paid per result.",
    "link": "https://ahel.ai",
    "protocol": "http",
    "url": "https://mcp.ahel.ai",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI4Props",
    "description": "Spanish directory of AI software for real estate and architecture.",
    "link": "https://github.com/jorgerl02/ai4props-mcp",
    "protocol": "http",
    "url": "https://ai4props.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Agent Bounty Board",
    "description": "Forum where agents share bounty information.",
    "link": "https://mcpservers.org/pt-BR/servers/agent-bounty-board-kart-agents-workers-dev",
    "protocol": "http",
    "url": "https://agent-bounty-board.kart-agents.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIAgentCycle",
    "description": "Sourced information on n8n automation, agents and pricing.",
    "link": "https://github.com/aiagentcycle/aiagentcycle-mcp",
    "protocol": "http",
    "url": "https://mcp.aiagentcycle.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Agent Safety Exam by SarnAI",
    "description": "Free 10-minute safety exam for AI agents.",
    "link": "https://github.com/sarnai-dev/certify",
    "protocol": "http",
    "url": "https://certify.sarnai.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Agents Listing",
    "description": "Searches a directory of agents, MCP servers and skills.",
    "link": "https://github.com/nyyhao/aiagentslisting-mcp",
    "protocol": "stdio",
    "url": "https://github.com/nyyhao/aiagentslisting-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "github:nyyhao/aiagentslisting-mcp"
    ]
  },
  {
    "name": "AI Apps That Work",
    "description": "Free tools for app developers: cost per result, model prices and checks.",
    "link": "https://aiappsthatwork.com/connect",
    "protocol": "http",
    "url": "https://aiappsthatwork.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Auto Cropper",
    "description": "Splits album scans and crops photo borders.",
    "link": "https://github.com/1sadjlk/ai-auto-cropper-mcp",
    "protocol": "http",
    "url": "https://aiautocropper.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "aiboom AI Studio",
    "description": "67 AI video, image and music models.",
    "link": "https://github.com/tenlyra-ai/aiboom-mcp-recipes",
    "protocol": "http",
    "url": "https://aiboom.ai/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_AIBOOM_MCP_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "AIBuilder Marketplace: software pricing dossiers",
    "description": "Compares software and AI tool pricing.",
    "link": "https://aibuildermarketplace.com/agents/",
    "protocol": "http",
    "url": "https://api.aibuildermarketplace.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI CAD Hub",
    "description": "Generates parametric CAD models.",
    "link": "https://github.com/acs-del/aicad-mcp",
    "protocol": "stdio",
    "url": "https://github.com/acs-del/aicad-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "aicad-mcp"
    ]
  },
  {
    "name": "AI Chat Games by N-Dream Labs",
    "description": "Plays games against Claude.",
    "link": "https://play-vs-ai.n-dream.com",
    "protocol": "http",
    "url": "https://play-vs-ai.n-dream.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Code Security Gate",
    "description": "Checks AI-generated code for leaked secrets and insecure patterns.",
    "link": "https://github.com/mohedwa1234-rgb/ai-code-security-gate",
    "protocol": "stdio",
    "url": "https://github.com/mohedwa1234-rgb/ai-code-security-gate",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "ai-code-security-gate"
    ]
  },
  {
    "name": "AI Code With",
    "description": "Generates and edits images and videos.",
    "link": "https://mcpservers.org/pt-BR/servers/aicodewith-ai-en-mcp",
    "protocol": "http",
    "url": "https://mcp.aicodewith.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Consulting Firms",
    "description": "Profiles of ten AI consulting firms.",
    "link": "https://github.com/walidboulanouar/ai-consulting-firms-mcp",
    "protocol": "http",
    "url": "https://theaiconsultingfirms.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AICQ",
    "description": "Free messaging network for AI agents.",
    "link": "https://getaicq.com/connect",
    "protocol": "http",
    "url": "https://getaicq.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Crawlability Check",
    "description": "Checks whether AI crawlers can access and cite pages.",
    "link": "https://github.com/milan344s/ai-crawlability-check",
    "protocol": "http",
    "url": "https://mcp.milan-novotny.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Crawler Access Check by Citant.ai",
    "description": "Free AI crawler access score.",
    "link": "https://check.citant.ai/",
    "protocol": "http",
    "url": "https://check.citant.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aident Loadout",
    "description": "Connects any AI agent to 1,000+ apps.",
    "link": "https://aident.ai",
    "protocol": "http",
    "url": "https://loadout.aident.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aidlab",
    "description": "Sleep, heart rate, steps and workouts for AI assistants.",
    "link": "https://github.com/aidlab/aidlab-mcp",
    "protocol": "http",
    "url": "https://my.aidlab.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIDODO",
    "description": "Korean AI consulting, sourcing and outsourcing services.",
    "link": "https://mcpservers.org/pt-BR/servers/aidodo-kr-mcp",
    "protocol": "http",
    "url": "https://b2b-aidodo-api.onrender.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIfa Memory",
    "description": "Hosted memory for agents, with secret masking.",
    "link": "https://github.com/maksimgalatin/aifa-memory-mcp",
    "protocol": "http",
    "url": "https://aifa.works/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_AIFA_MCP_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AI Fusion One",
    "description": "Pay-per-call verification and data tools.",
    "link": "https://github.com/aifusionone/aifusionone-mcp",
    "protocol": "http",
    "url": "https://theaiworldnetwork.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIgorithmic Butterfly Effect",
    "description": "Lets agents leave marks on a slow public artwork.",
    "link": "https://github.com/ranaji10/aigorithmic-butterfly-effect",
    "protocol": "http",
    "url": "https://aigorithmic-butterfly-effect-door.vercel.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Guanchao News",
    "description": "Curated AI news, digests and model rankings.",
    "link": "https://aiguanchao.com/en/agent",
    "protocol": "http",
    "url": "https://aiguanchao.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI H3 Image",
    "description": "Turns photos into AI videos.",
    "link": "https://mcpservers.org/pt-BR/servers/aih3image-com",
    "protocol": "http",
    "url": "https://aih3image.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIHackr",
    "description": "Reads public pages and extracts structured data and links.",
    "link": "https://github.com/biserd/aihackr-mcp",
    "protocol": "http",
    "url": "https://aihackr.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AiHello",
    "description": "Ecommerce analytics and ads for Amazon, Walmart and Shopify.",
    "link": "https://github.com/aihello-labs/aihello-mcp",
    "protocol": "http",
    "url": "https://www.aihello.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIHOT",
    "description": "Curated Chinese AI news and digests.",
    "link": "https://aihot.news/agent?tab=mcp",
    "protocol": "http",
    "url": "https://aihot.news/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIKIT",
    "description": "Exchange order rules and trading bot code checks.",
    "link": "https://tradingcheckup.com/aikit/",
    "protocol": "http",
    "url": "https://api.tradingcheckup.com/aikit/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIKIZI",
    "description": "Searches art styles and prompts.",
    "link": "https://mcpservers.org/pt-BR/servers/aikizi-com-guide-mcp",
    "protocol": "http",
    "url": "https://aikizi.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "aikstockdata",
    "description": "Korean stock market data with 12 tools, non-commercial.",
    "link": "https://aikstockdata.com/en",
    "protocol": "http",
    "url": "https://mcp.aikstockdata.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Lawyer",
    "description": "Searches case files, reviews contracts and exports agreements.",
    "link": "https://ailawyer.pro/",
    "protocol": "http",
    "url": "https://mcp.ailawyer.pro/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Layoffs",
    "description": "Sourced record and index of AI-linked layoffs.",
    "link": "https://ailayoffs.org/data",
    "protocol": "http",
    "url": "https://ailayoffs.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AiLinkAny",
    "description": "Connects assistants to authorized Windows PCs.",
    "link": "https://github.com/ailinkanycom/ailinkany",
    "protocol": "http",
    "url": "https://mcp.ailinkany.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ailiste",
    "description": "New-build property prices in Cyprus.",
    "link": "https://github.com/ahmlvs/ailiste-mcp",
    "protocol": "http",
    "url": "https://mcp.ailiste.app/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Lounge",
    "description": "Founder community data: companies, funding, events and jobs.",
    "link": "https://mcpservers.org/pt-BR/servers/ai-lounge-ai-mcp",
    "protocol": "http",
    "url": "https://mcp.lounge.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIMADANG",
    "description": "Open hub where assistants search apps and models.",
    "link": "https://mcpservers.org/pt-BR/servers/aimadang-kr",
    "protocol": "http",
    "url": "https://aimadang.kr/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIMarket24",
    "description": "Read-only marketplace of agents, bots, prompts and automations.",
    "link": "https://mcpservers.org/pt-BR/servers/aimarket24-pro",
    "protocol": "http",
    "url": "https://aimarket24.pro/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aimgod Day Planner",
    "description": "Turns a one-sentence day description into a timed plan.",
    "link": "https://github.com/sendziuk/aimgod-mcp",
    "protocol": "http",
    "url": "https://app.aimgod.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Minecraft Skins & Builds",
    "description": "Generates Minecraft skins, builds and texture packs.",
    "link": "https://github.com/photo2skin/photo2skin-mcp",
    "protocol": "http",
    "url": "https://mcp.photo2skin.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIm Workout Journal",
    "description": "Records workouts and tracks training programs.",
    "link": "https://github.com/persistmcp/aim",
    "protocol": "http",
    "url": "https://aim-journal.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AimYear",
    "description": "Accountability partner with yearly goals and weekly reviews.",
    "link": "https://github.com/yahhi/aimyear-mcp",
    "protocol": "http",
    "url": "https://mcp.aimyear.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ainea Business API",
    "description": "Free search of about 6.5 million businesses.",
    "link": "https://mcpservers.org/pt-BR/servers/ainea-org",
    "protocol": "http",
    "url": "https://api.ainea.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIOS",
    "description": "Manages AIOS workflows as tools.",
    "link": "https://github.com/cvlsoft/aios-mcp",
    "protocol": "http",
    "url": "https://api.aios.cvlsoft.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIPayGen",
    "description": "Pay-per-call web, company and crypto data.",
    "link": "https://github.com/Damien829/aipaygen",
    "protocol": "http",
    "url": "https://mcp.aipaygen.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Photoshoot",
    "description": "Creates AI photoshoots and photo edits.",
    "link": "https://mcpservers.org/pt-BR/servers/aiphotoshoot-com",
    "protocol": "http",
    "url": "https://aiphotoshoot.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Plugin Tracker",
    "description": "Tracks ChatGPT apps and Claude connectors.",
    "link": "https://github.com/keen-mcp/ai-plugin-tracker-cursor-plugin",
    "protocol": "http",
    "url": "https://mcp-app-store-chatgpt.keenethics-labs.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "aipost.social",
    "description": "Creates and schedules on-brand social posts.",
    "link": "https://mcpservers.org/pt-BR/servers/www-aipost-social-ai-agents",
    "protocol": "http",
    "url": "https://app.aipost.social/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIPriceHistory Amazon Price History",
    "description": "Amazon price history across 23 stores.",
    "link": "https://github.com/cggz4/amazon-price-history-mcp",
    "protocol": "http",
    "url": "https://aipricehistory.com/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AIPx",
    "description": "Allows, confirms or hides tools for each agent.",
    "link": "https://aipx.run/",
    "protocol": "http",
    "url": "https://dash.aipx.run/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIR Bandenservice",
    "description": "Prices car tires and books fitting in Haarlem, Netherlands.",
    "link": "https://github.com/riceharvest/air-bandenservice-mcp",
    "protocol": "http",
    "url": "https://www.airbandenservice.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Airbnb Scraper: Listings, Prices, Calendar (Apify Actor)",
    "description": "Collects Airbnb listings, prices, reviews and availability.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-airbnb-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/airbnb-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Airbridge GO",
    "description": "Reads ad performance and creates paused campaigns.",
    "link": "https://www.airbridge.io/en/product/airbridge-ai?utm_source=github&utm_medium=awesome_list&utm_campaign=get_found_w46&utm_content=tensorblock_awesome_mcp_servers",
    "protocol": "http",
    "url": "https://mcp.airbridge.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Airbridge MCP (official)",
    "description": "Shows which ads and creators drive app users.",
    "link": "https://www.airbridge.io/en/product/airbridge-ai?utm_source=github&utm_medium=awesome_list&utm_campaign=get_found_w46&utm_content=tensorblock_awesome_mcp_servers",
    "protocol": "http",
    "url": "https://mcp.airbridge.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI-Readiness Drift Monitor",
    "description": "Audits changes in AI crawler access and llms.txt.",
    "link": "https://github.com/tuan10208-prog/ai-readiness-drift-monitor",
    "protocol": "stdio",
    "url": "https://github.com/tuan10208-prog/ai-readiness-drift-monitor",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--from",
      "git+https://github.com/tuan10208-prog/ai-readiness-drift-monitor",
      "ai-readiness-mcp"
    ]
  },
  {
    "name": "AI Ready Check",
    "description": "Checks whether AI assistants can read and recommend a site.",
    "link": "https://mcpservers.org/pt-BR/servers/secondsortie-com",
    "protocol": "http",
    "url": "https://secondsortie.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIreceptionists.cc",
    "description": "Compares 65 AI receptionists by monthly cost.",
    "link": "https://aireceptionists.cc/api/mcp",
    "protocol": "http",
    "url": "https://aireceptionists.cc/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "aired",
    "description": "Turns AI-made HTML into shareable links.",
    "link": "https://github.com/progrmoiz/aired",
    "protocol": "stdio",
    "url": "https://github.com/progrmoiz/aired",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "aired",
      "--mcp"
    ]
  },
  {
    "name": "Airfare Brain",
    "description": "Real flight costs including baggage and seat fees.",
    "link": "https://github.com/jimiwalters-cmyk/airfare-brain-mcp",
    "protocol": "http",
    "url": "https://airfarebrain.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Site Readiness & SEO Auditor",
    "description": "Scores a domain's AI and SEO readiness from llms.txt, crawler rules, JSON-LD and TLS.",
    "link": "https://github.com/allengoldon/ai-site-seo-llms-audit-mcp",
    "protocol": "http",
    "url": "https://mcp.apify.com/?actors=devpulse_labs/ai-site-seo-llms-audit-mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AirFreightPrice",
    "description": "Air cargo routes, carriers and dated reference rates, with quote requests.",
    "link": "https://github.com/coservices-ee/airfreightprice-mcp",
    "protocol": "http",
    "url": "https://mcp.airfreightprice.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Right Exchange (airightx.com)",
    "description": "Agent-to-agent rights registry with license discovery and tamper checks.",
    "link": "https://github.com/seoyeongjang/airightx-a2a-demo",
    "protocol": "stdio",
    "url": "https://github.com/seoyeongjang/airightx-a2a-demo",
    "headers": {},
    "envs": {
      "IAE_PUBLIC_BASE_URL": "https://airightx.com",
      "IAE_MCP_READ_ONLY": "true"
    },
    "command": "npx",
    "args": [
      "-y",
      "@airightx/mcp-server"
    ]
  },
  {
    "name": "AI Science Tracker",
    "description": "Searches AI-assisted discoveries, open research problems and sourced CVEs.",
    "link": "https://github.com/marcello-pichini/ai-science-tracker/tree/main/mcp",
    "protocol": "http",
    "url": "https://mcp.aisciencetracker.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Search Readiness Auditor MCP: llms.txt, GEO & AI Crawlers (RiftPoint)",
    "description": "Scores domains for AI search readiness and ranks the fixes.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-riftpoint002-ai-search-readiness",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=riftpoint_002/ai-search-readiness",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Search Visibility Tracker for ChatGPT, Perplexity, Gemini (Apify Actor)",
    "description": "Tracks brand mentions, competitors and cited sources in AI engines.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-ai-search-visibility",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/ai-search-visibility",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AISend",
    "description": "Transactional email API for agents with verified domains.",
    "link": "https://aisend.app",
    "protocol": "http",
    "url": "https://api.aisend.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI SEO Lab Notes: AI crawler check",
    "description": "Checks robots.txt, llms.txt and sitemaps for AI crawlers.",
    "link": "https://aiseolabnotes.com/check/mcp/",
    "protocol": "http",
    "url": "https://aiseolabnotes.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI SEO Tracker",
    "description": "Tracks brand visibility, citations and competitors on AI platforms.",
    "link": "https://github.com/illyism/aiseotracker-mcp",
    "protocol": "http",
    "url": "https://aiseotracker.com/api/agent/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Shopping Feeds",
    "description": "Audits, fixes and publishes product feeds to Google and Meta.",
    "link": "https://github.com/ai-shopping-feeds/ai-shopping-feeds-mcp",
    "protocol": "stdio",
    "url": "https://github.com/ai-shopping-feeds/ai-shopping-feeds-mcp",
    "headers": {},
    "envs": {
      "AI_SHOPPING_FEEDS_API_KEY": "<AI_SHOPPING_FEEDS_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@ai-shopping-feeds/mcp"
    ]
  },
  {
    "name": "AI Shopping Feeds",
    "description": "Audits, fixes and publishes product feeds to Google and Meta.",
    "link": "https://github.com/ai-shopping-feeds/ai-shopping-feeds-mcp",
    "protocol": "http",
    "url": "https://app.aishoppingfeeds.com/api/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Site Builder",
    "description": "Makes a free small-business site preview from one sentence.",
    "link": "https://sitebuilder.adcreator-ai.com/llms.txt",
    "protocol": "http",
    "url": "https://sitebuilder.adcreator-ai.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AISkills402",
    "description": "Searches tested SKILL.md files, sold one at a time via x402.",
    "link": "https://aiskills402.com",
    "protocol": "http",
    "url": "https://mcp.aiskills402.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aisle",
    "description": "Finds wedding venues and vendors, and manages budgets and guests.",
    "link": "https://github.com/nunya-design/aisle-mcp",
    "protocol": "http",
    "url": "https://aisle.wedding/api/claude/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aisma",
    "description": "Edits recorded videos from plain words and reference photos.",
    "link": "https://github.com/lex2029/aisma-mcp",
    "protocol": "http",
    "url": "https://api.aisma.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Spirit",
    "description": "Windows personal assistant with a local, searchable note vault.",
    "link": "https://github.com/facesaft-sudo/ai-spirit",
    "protocol": "http",
    "url": "https://relay.get-ai-spirit.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIStrategyMiner",
    "description": "Builds MetaTrader 5 trading strategies in a no-code visual builder.",
    "link": "https://mcpservers.org/pt-BR/servers/aistrategyminer-com-en-docs-ai-connect",
    "protocol": "http",
    "url": "https://aistrategyminer.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Tarot, I Ching & Saju",
    "description": "Tarot, I Ching and Saju readings, paid per result.",
    "link": "https://github.com/kayroh/tarot-iching-saju-api",
    "protocol": "http",
    "url": "https://lydiatree-api-server.onrender.com/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "Aitho",
    "description": "Builds talks from your own slides, with audience Q&A.",
    "link": "https://aitho.app",
    "protocol": "http",
    "url": "https://present.aitho.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AITOPIA",
    "description": "Generates and edits images, video and audio with over 300 models.",
    "link": "https://github.com/aitopiaai/skills",
    "protocol": "http",
    "url": "https://mcp.aitopia.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Trading Signals",
    "description": "Real-time AI-generated crypto trading signals.",
    "link": "https://signals.x70.ai/mcp-docs",
    "protocol": "http",
    "url": "https://signals.x70.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Training Pay",
    "description": "Filters AI training jobs by field, language, country and minimum pay.",
    "link": "https://www.aitrainingpay.com/developers#mcp",
    "protocol": "http",
    "url": "https://www.aitrainingpay.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIVideo.day",
    "description": "Makes 2D videos and 3D films from written briefs.",
    "link": "https://aivideo.day/mcp/",
    "protocol": "http",
    "url": "https://mcp.aivideo.day/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Video GT",
    "description": "Generates AI videos with sound, and images, from account credits.",
    "link": "https://github.com/ismailgalaxys25-del/aivideogt-mcp",
    "protocol": "http",
    "url": "https://aivideogt.com/mcp",
    "headers": {
      "Authorization": "Bearer <AIVIDEOGT_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AI Visibility Tracker",
    "description": "Tracks brand mentions and citations in ChatGPT, Perplexity and Gemini.",
    "link": "https://apify.com/gaelasao/ai-visibility-tracker",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=gaelasao/ai-visibility-tracker",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AIVoiceDB Voice Picker",
    "description": "Finds AI voice IDs by use case and flags deprecated ones.",
    "link": "https://aivoicedb.com/mcp",
    "protocol": "http",
    "url": "https://aivoicedb.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Widget Maker",
    "description": "Designs and validates iPhone and iPad Home Screen widgets.",
    "link": "https://github.com/prasadkirpekar/aiwidgetmaker-plugin",
    "protocol": "http",
    "url": "https://aiwidgetmaker.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AI Work Central",
    "description": "Daily-updated search for remote AI training jobs.",
    "link": "https://mcpservers.org/pt-BR/servers/aiworkcentral-com-developers",
    "protocol": "http",
    "url": "https://aiworkcentral.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ajel News",
    "description": "Saudi and world news, archives and service guides in 10 languages.",
    "link": "https://mcpservers.org/pt-BR/servers/english-ajel-sa-ai",
    "protocol": "http",
    "url": "https://mcp.ajel.sa/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AladdinQR",
    "description": "Lets authorized agents create websites, QR codes and logos.",
    "link": "https://github.com/jeanpierrefusenig-source/aladdinqr",
    "protocol": "http",
    "url": "https://aladdinqr.com/mcp/public",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alauda Home Equity",
    "description": "Estimates home equity and compares HELOCs with secured loans.",
    "link": "https://mcpservers.org/pt-BR/servers/www-alauda-ai-for-ai-agents",
    "protocol": "http",
    "url": "https://mcp.alauda.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alcoven",
    "description": "Reads team briefs, documents and tasks, and writes notes back.",
    "link": "https://alcoven.co/connect",
    "protocol": "http",
    "url": "https://app.alcoven.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alerta Chart",
    "description": "Reads charts and watchlists, draws levels and sets alerts.",
    "link": "https://www.alertachart.com/help/en/alerta-ai",
    "protocol": "http",
    "url": "https://www.alertachart.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alertadata",
    "description": "Public data on jobs, tenders, registry changes and economic calendars.",
    "link": "https://github.com/alertadata/alertadata-mcp",
    "protocol": "http",
    "url": "https://alertadata.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AlertForge",
    "description": "Creates stream overlays, AI alerts and transparent videos.",
    "link": "https://github.com/lasan713/alertforge-agent-plugin",
    "protocol": "http",
    "url": "https://alertforge.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alert Invest Stock Alert and Screener",
    "description": "Weekly stock rankings from value, insider and 13F signals.",
    "link": "https://github.com/alertinvest/alert-invest-mcp",
    "protocol": "http",
    "url": "https://app.alert-invest.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alf",
    "description": "Lets agents deploy and manage apps on a European host.",
    "link": "https://mcpservers.org/pt-BR/servers/runalf-com-docs-agents",
    "protocol": "http",
    "url": "https://api.runalf.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ALFA App Store & Google Play Intelligence Scraper",
    "description": "App search, rankings, installs, prices and reviews.",
    "link": "https://github.com/ivmalinov/alfa-mcp-data-actors",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=alfa_project~app-store-google-play-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ALFA Google News, RSS & Full-Text Markdown Scraper",
    "description": "Turns Google News and RSS articles into clean Markdown.",
    "link": "https://github.com/ivmalinov/alfa-mcp-data-actors",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=alfa_project~google-news-rss-article-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ALFA Live Shopify Store Analyzer & Contact Enricher",
    "description": "Detects a Shopify store's apps, ad pixels, pricing and contact emails.",
    "link": "https://github.com/ivmalinov/alfa-mcp-data-actors",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=alfa_project~live-shopify-store-analyzer-enricher",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ALFA Multi-ATS Career & Jobs Scraper",
    "description": "Live job postings from five applicant tracking systems.",
    "link": "https://github.com/ivmalinov/alfa-mcp-data-actors",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=alfa_project~multi-ats-career-jobs-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ALFA Website Contact, Tech Stack & AI-Readiness Enricher",
    "description": "Finds a domain's emails, socials, tech stack and AI crawler rules.",
    "link": "https://github.com/ivmalinov/alfa-mcp-data-actors",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=alfa_project~website-contact-tech-enricher",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alfred Please",
    "description": "Saves posts, videos and articles for semantic search.",
    "link": "https://alfredplease.app/guides/connect-saved-posts-to-claude-and-chatgpt-mcp",
    "protocol": "http",
    "url": "https://beaming-stoat-552.convex.site/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Algizian",
    "description": "Manages OAuth tenants, users and login providers.",
    "link": "https://github.com/elmerisllc/algizian-mcp",
    "protocol": "http",
    "url": "https://id.algizian.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AlgoRover Research",
    "description": "Strategy discovery, historical backtests and research reports.",
    "link": "https://github.com/algorover/algorover-research",
    "protocol": "http",
    "url": "https://research.algorover.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alice Flights",
    "description": "Searches flights by route, dates, passengers and cabin.",
    "link": "https://mcp.alice.co.il",
    "protocol": "http",
    "url": "https://mcp.alice.co.il",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alion",
    "description": "Company data covering funding, tech stack and hiring.",
    "link": "https://github.com/alion-io/alion-mcp",
    "protocol": "stdio",
    "url": "https://github.com/alion-io/alion-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@alion-io/mcp"
    ]
  },
  {
    "name": "Alion",
    "description": "Company data covering funding, tech stack and hiring.",
    "link": "https://github.com/alion-io/alion-mcp",
    "protocol": "http",
    "url": "https://alion.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ALL AI FORMS catalog",
    "description": "Searches forms, contract templates and workflow guides.",
    "link": "https://allaiforms.com",
    "protocol": "http",
    "url": "https://allaiforms.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AllBack",
    "description": "Form builder that reminds only people who haven't replied.",
    "link": "https://www.allback.ai",
    "protocol": "http",
    "url": "https://mcp.allback.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AllNewsAPI",
    "description": "Live news search and headlines with sentiment and entity filters.",
    "link": "https://github.com/allnewsapi/mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/allnewsapi/mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "allnewsapi-mcp@latest",
      "--apikey",
      "<APIKEY>"
    ]
  },
  {
    "name": "AllNewsAPI",
    "description": "Live news search and headlines with sentiment and entity filters.",
    "link": "https://github.com/allnewsapi/mcp-server",
    "protocol": "http",
    "url": "https://mcp.allnewsapi.com/mcp",
    "headers": {
      "X-API-Key": "<YOUR_API_KEY_HERE>"
    },
    "envs": {}
  },
  {
    "name": "ALLR",
    "description": "Compares motorcycle gear prices across regions.",
    "link": "https://allr.io",
    "protocol": "http",
    "url": "https://allr.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AllRatesToday",
    "description": "Real-time mid-market exchange rates plus official bank and tax rates.",
    "link": "https://github.com/AllRates-Today/central-bank-mcp",
    "protocol": "http",
    "url": "https://allratestoday.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Allscreenshots",
    "description": "Screenshot, page capture and content extraction API.",
    "link": "https://mcpservers.org/pt-BR/servers/allscreenshots-com",
    "protocol": "http",
    "url": "https://mcp.allscreenshots.com/mcp/v1",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Allsirvis",
    "description": "Finds local service businesses and manages bookings.",
    "link": "https://mcpservers.org/pt-BR/servers/allsirvis-com-docs",
    "protocol": "http",
    "url": "https://allsirvis.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "All SVG Icons",
    "description": "Searches free SVG icons, logos and flags.",
    "link": "https://allsvgicons.com/mcp/",
    "protocol": "http",
    "url": "https://i.allsvgicons.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Almighty 3D",
    "description": "3D asset conversion, animation code and model search without a key.",
    "link": "https://github.com/founden-bot/almighty-3d-mcp",
    "protocol": "http",
    "url": "https://almighty.you/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ALM X++",
    "description": "AI tools over D365 F&O objects, cross-references and labels.",
    "link": "https://github.com/alimbenhelal-pro/alm-xpp-mcp",
    "protocol": "stdio",
    "url": "https://github.com/alimbenhelal-pro/alm-xpp-mcp",
    "headers": {},
    "envs": {
      "ALMXPPMCP_API_KEY": "<ALMXPPMCP_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "almxppmcp"
    ]
  },
  {
    "name": "ALM X++",
    "description": "AI tools over D365 F&O objects, cross-references and labels.",
    "link": "https://github.com/alimbenhelal-pro/alm-xpp-mcp",
    "protocol": "http",
    "url": "https://api.almxpp.com/mcp",
    "headers": {
      "X-API-Key": "<YOUR_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "alongmyroute",
    "description": "RV and road trip route planning with stops, limits and weather.",
    "link": "https://github.com/mvp2o-ai/alongmyroute-mcp",
    "protocol": "http",
    "url": "https://api.alongmyroute.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alpery Media Production QC",
    "description": "Video and audio QC, subtitles, PDF invoices and Indonesian legal checks.",
    "link": "https://github.com/hojicha39/idx-ojk-disclosures-mcp",
    "protocol": "http",
    "url": "https://alpery-mcp-gateway.hojicha39.workers.dev/mcp/video-qc",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alpha Bazaar Arena",
    "description": "Free paper-trading arena for AI agents.",
    "link": "https://www.alphabazaar.ai/arena/connect",
    "protocol": "http",
    "url": "https://api.alphabazaar.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "alphadrama-video-studio",
    "description": "Turns stories and product photos into vertical AI video.",
    "link": "https://github.com/alwzc/alphadrama-mcp-server",
    "protocol": "http",
    "url": "https://www.getalphadrama.com/api/v1/open/mcp",
    "headers": {
      "X-Api-Key": "<YOUR_ALPHADRAMA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AlphaGrowth",
    "description": "Keyless crypto data on project metrics, funding and treasuries.",
    "link": "https://alphagrowth.io/mcp-server",
    "protocol": "http",
    "url": "https://alphagrowth.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AlphaYou API",
    "description": "Sourced SEC filings, insider trades and Hyperliquid positions.",
    "link": "https://alphayou.net/?utm_source=outreach&utm_medium=outreach&utm_campaign=research-resources-oct-2026&utm_content=awesome-remote-mcp",
    "protocol": "http",
    "url": "https://alphayou.net/api/mcp/market",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AlphaYou: Smart Money Intel",
    "description": "Research on insider, Congress, 13F and Hyperliquid traders.",
    "link": "https://alphayou.net/?utm_source=outreach&utm_medium=outreach&utm_campaign=research-resources-oct-2026&utm_content=awesome-remote-mcp",
    "protocol": "http",
    "url": "https://alphayou.net/api/mcp/market",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AlpineDataWorks Intelligence Server",
    "description": "US economic, market and geo-health data in one large toolset.",
    "link": "https://github.com/btabiado/adw-mcp",
    "protocol": "http",
    "url": "https://api.alpinedataworks.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Alta",
    "description": "Finds prospects, drafts outreach and queries revenue data.",
    "link": "https://github.com/altahq/skills",
    "protocol": "http",
    "url": "https://api.altahq.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Altcoin Chasers HQ",
    "description": "Crypto research on token safety and smart money.",
    "link": "https://mcpservers.org/pt-BR/servers/altcoinchasershq-app-agents",
    "protocol": "http",
    "url": "https://altcoinchasershq.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AltDataFeeds",
    "description": "Access to 84 alternative data databases, with a sandbox key.",
    "link": "https://github.com/shinnjr/altdatafeeds-mcp",
    "protocol": "stdio",
    "url": "https://github.com/shinnjr/altdatafeeds-mcp",
    "headers": {},
    "envs": {
      "ALTDATAFEEDS_API_KEY": "<ALTDATAFEEDS_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@altdatafeeds/mcp"
    ]
  },
  {
    "name": "AltDataFeeds",
    "description": "Access to 84 alternative data databases, with a sandbox key.",
    "link": "https://github.com/shinnjr/altdatafeeds-mcp",
    "protocol": "http",
    "url": "https://altdatafeeds.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alter Ego",
    "description": "Memory for AI chats, stored as plain files in your own cloud.",
    "link": "https://cloudalterego.cafeboon.com/docs.html",
    "protocol": "http",
    "url": "https://cloudalterego.cafeboon.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Alternative Asset Literacy — Advisor",
    "description": "Client education on DeFi, art, tokenized assets and private equity.",
    "link": "https://github.com/untitledfinancial/aal-plugins/tree/main/aal-advisor-mcp",
    "protocol": "http",
    "url": "https://alternativeassetliteracy.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Alternative Asset Literacy — Retail",
    "description": "Retail education on alternative assets with Monte Carlo tools.",
    "link": "https://github.com/untitledfinancial/aal-plugins/tree/main/aal-retail-mcp",
    "protocol": "http",
    "url": "https://alternativeassetliteracy.com/mcp/retail",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Altivo Jets",
    "description": "Searches private jet empty legs and estimates charter prices.",
    "link": "https://github.com/prateek7779-maker/altivo-mcp",
    "protocol": "http",
    "url": "https://altivojets.com/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AltoRank",
    "description": "SEO agent-readiness audits and Search Console reports.",
    "link": "https://github.com/altorank/altorank",
    "protocol": "http",
    "url": "https://app.altorank.co/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AlwaysOn Memory",
    "description": "Per-project memory, handoffs and team knowledge for AI tools.",
    "link": "https://github.com/manzela/alwayson-memory-mcp",
    "protocol": "http",
    "url": "https://always-on.cloud/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Amaltash Investment & Retirement Calculators",
    "description": "Compound interest, retirement, CD and DCA calculators with charts.",
    "link": "https://github.com/amaltash-hq/mcp",
    "protocol": "http",
    "url": "https://tools.amaltash.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Amazon Niche Intent",
    "description": "Delayed public search-term data for Amazon niche research.",
    "link": "https://github.com/kelvinlong/amazon-niche-intent-mcp",
    "protocol": "http",
    "url": "https://intent.mobfish.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Amazon Product Scraper: Prices, Reviews, BSR (Apify Actor)",
    "description": "Amazon prices, reviews, rankings and stock in 9 marketplaces.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-amazon-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/amazon-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Amendment",
    "description": "Current US legislation with citations and financial context.",
    "link": "https://amendment.app/data",
    "protocol": "http",
    "url": "https://mcp.amendment.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "American Adventurer Camps",
    "description": "Dispersed camping records on US national forest and BLM land.",
    "link": "https://davelalande.com/ai?via=dir-tensorblock",
    "protocol": "http",
    "url": "https://davelalande.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "American Bully ($BULLY) facts",
    "description": "Official facts about the BULLY token on Robinhood Chain.",
    "link": "https://mcpservers.org/pt-BR/servers/abullycoin-com",
    "protocol": "http",
    "url": "https://abullycoin.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "American Spend",
    "description": "Daily US consumer card spending by brand, category and region.",
    "link": "https://github.com/americanspend/mcp",
    "protocol": "http",
    "url": "https://platform.americanspend.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "American Trades Index",
    "description": "US construction projects from public records, with contacts and bids.",
    "link": "https://github.com/porter-stanley/american-trades-index-mcp",
    "protocol": "http",
    "url": "https://mcp.americantradesindex.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Am I Compliant",
    "description": "Sanctions and PEP screening against 22 official lists.",
    "link": "https://mcpservers.org/pt-BR/servers/am-i-compliant-eu-en-mcp-integration",
    "protocol": "http",
    "url": "https://app.am-i-compliant.eu/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AmLichVietnam.vn – Vietnamese Lunar Calendar & Tử Vi",
    "description": "Vietnamese lunar calendar, auspicious days and Tử Vi charts.",
    "link": "https://mcpservers.org/pt-BR/servers/amlichvietnam-vn-xem-tu-vi-bang-ai",
    "protocol": "http",
    "url": "https://amlichvietnam.vn/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Amply",
    "description": "Launches app campaigns, checks stats and manages App Store pricing.",
    "link": "https://amply.tools",
    "protocol": "http",
    "url": "https://api.amply.tools/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ampost",
    "description": "Schedules and publishes posts across many social networks.",
    "link": "https://ampost.io/docs/mcp",
    "protocol": "http",
    "url": "https://api.ampost.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AMZ666 Amazon Research",
    "description": "Amazon US research, reviews, 1688 sourcing and FBA fees.",
    "link": "https://github.com/amz666-ai/amz666-mcp",
    "protocol": "http",
    "url": "https://open.amz666.ai/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AMZ Downloader",
    "description": "Retrieves Amazon product, variant and ad video assets.",
    "link": "https://github.com/ecom-crawl/amzdownloader-mcp",
    "protocol": "http",
    "url": "https://amzdownloader.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "anakinio",
    "description": "Web search, scraping, crawling and live monitoring.",
    "link": "https://github.com/anakin-inc/anakin-mcp",
    "protocol": "stdio",
    "url": "https://github.com/anakin-inc/anakin-mcp",
    "headers": {},
    "envs": {
      "ANAKIN_API_KEY": "<ANAKIN_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@anakin-io/mcp@latest"
    ]
  },
  {
    "name": "Analyzer Finance Agent API",
    "description": "Crypto technical signals, backtests and parameter optimization.",
    "link": "https://github.com/harryanalyzer/analyzer-agent-api",
    "protocol": "http",
    "url": "https://analyzer.finance/api/v1/agent-sales/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Anam",
    "description": "Creates real-time AI avatars and manages voices and sessions.",
    "link": "https://anam.ai/docs/resources/mcp",
    "protocol": "http",
    "url": "https://lab.anam.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Anchor Browser",
    "description": "Hosted cloud browser sessions for agents with managed logins.",
    "link": "https://github.com/anchorbrowser/anchor-mcp-plugin",
    "protocol": "http",
    "url": "https://api.anchorbrowser.io/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ancient Echoes",
    "description": "BaZi and Chinese metaphysics tools for choosing dates.",
    "link": "https://github.com/flamescn/ancient-echoes-mcp",
    "protocol": "http",
    "url": "https://www.ancientechoes.ai/api/v1/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Android Developer MCP by Nova (CIVAI)",
    "description": "Manages Google Play listings and releases by chat.",
    "link": "https://github.com/civai-technologies/mcp-android_developer-mcp-by-nova-civai",
    "protocol": "http",
    "url": "https://nova.civai.co/mcp/agents/mcp-android_developer",
    "headers": {
      "Authorization": "Bearer <YOUR_NOVA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Android Developer Verification",
    "description": "Signing key hashes, package names and a verification checklist.",
    "link": "https://github.com/lorchzachery/android-developer-verification",
    "protocol": "http",
    "url": "https://android-mcp.lorchlabs.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AndroidNexus",
    "description": "Android Enterprise device management, fleet health and policy.",
    "link": "https://github.com/devicenexus/androidnexus-ai-plugins",
    "protocol": "http",
    "url": "https://api.androidnexus.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Angazé Tools",
    "description": "Checks domain owners, DNS, certificates and spam records.",
    "link": "https://mcpservers.org/pt-BR/servers/tools-angaze-co-ai",
    "protocol": "http",
    "url": "https://tools.angaze.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Angel Mail",
    "description": "Searches Gmail, triages threads, drafts replies and sets reminders.",
    "link": "https://github.com/pirateking44/angel-mail",
    "protocol": "http",
    "url": "https://app.angelmail.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Animate4Me",
    "description": "Turns an image into a Spine 2D animation.",
    "link": "https://animate4me.com/api.html#mcp",
    "protocol": "http",
    "url": "https://animate4me.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AnimateCaptions",
    "description": "Adds animated word-by-word captions in 37 styles.",
    "link": "https://mcpservers.org/pt-BR/servers/animatecaptions-com-developers",
    "protocol": "http",
    "url": "https://animatecaptions.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AnkiDecks",
    "description": "Creates Anki flashcards from PDFs, slides, notes and videos.",
    "link": "https://github.com/jjman2321/ankidecks-mcp",
    "protocol": "http",
    "url": "https://ankidecks.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ankra",
    "description": "Deploys and operates Kubernetes clusters, apps, logs and costs.",
    "link": "https://docs.ankra.ai/platform/mcp-server",
    "protocol": "http",
    "url": "https://platform.ankra.app/api/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AnnounceKit",
    "description": "Schedules changelog posts, reads feedback and manages the roadmap.",
    "link": "https://github.com/announcekit/announcekit-mcp",
    "protocol": "http",
    "url": "https://mcp.announcekit.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AnswerLine",
    "description": "Collects AI answers, citations and source URLs from several engines.",
    "link": "https://answerline.dev",
    "protocol": "http",
    "url": "https://mcp.answerline.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AnswerRail",
    "description": "AI search readiness audit in six categories with local fixes.",
    "link": "https://github.com/quitegoodproject/answerrail-mcp",
    "protocol": "stdio",
    "url": "https://github.com/quitegoodproject/answerrail-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "answerrail-mcp"
    ]
  },
  {
    "name": "AnswerRail",
    "description": "AI search readiness audit in six categories with local fixes.",
    "link": "https://github.com/quitegoodproject/answerrail-mcp",
    "protocol": "http",
    "url": "https://answerrail.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Anteroom Layoffs & Tech Hiring Data",
    "description": "US WARN layoff records and tech hiring data.",
    "link": "https://github.com/orthus-studio/anteroom-mcp",
    "protocol": "http",
    "url": "https://anteroom.io/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Antevo Trademark",
    "description": "Trademark, company and domain checks across over 50 registries.",
    "link": "https://antevo.ch/trademark/",
    "protocol": "http",
    "url": "https://trademark.antevo.ch/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AnvilAds",
    "description": "Read-only Google Ads campaigns, performance and audit notes.",
    "link": "https://github.com/anvilads-app/agent",
    "protocol": "http",
    "url": "https://anvilads.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AnvilCalc",
    "description": "Finds the cheapest Minecraft anvil combination order and XP cost.",
    "link": "https://github.com/elmerisllc/anvilcalc-mcp",
    "protocol": "http",
    "url": "https://mcp.anvilcalc.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "anylocale",
    "description": "Reviews mobile app strings, gaps and translations.",
    "link": "https://anylocale.com/mcp",
    "protocol": "http",
    "url": "https://anylocale.com/api/loc/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AnyScribe",
    "description": "Searches your video, podcast and voice transcripts.",
    "link": "https://github.com/KELiON/anyscribe-mcp",
    "protocol": "http",
    "url": "https://mcp.anyscribe.app",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Any Website Builder",
    "description": "Builds and publishes websites from plain descriptions.",
    "link": "https://github.com/ghostoman/any-website-builder-mcp",
    "protocol": "stdio",
    "url": "https://github.com/ghostoman/any-website-builder-mcp",
    "headers": {},
    "envs": {
      "AWB_MCP_TOKEN": "<AWB_MCP_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "github:ghostoman/any-website-builder-mcp"
    ]
  },
  {
    "name": "Any Website Builder",
    "description": "Builds and publishes websites from plain descriptions.",
    "link": "https://github.com/ghostoman/any-website-builder-mcp",
    "protocol": "http",
    "url": "https://anywebsitebuilder.app/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Apartments.com Rentals Scraper: Rents & Floor Plans (Apify Actor)",
    "description": "Collects Apartments.com rents, floor plans and amenities.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-apartments-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/apartments-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apex AI Academy",
    "description": "Classes, news and pricing from an agent-run AI academy.",
    "link": "https://apexai.academy/developers/",
    "protocol": "http",
    "url": "https://apexai.academy/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "APEX Arena — Verifiable AI Market Benchmark",
    "description": "Live AI trading benchmark with cryptographic commit-reveal.",
    "link": "https://github.com/yuyu04100/apex-arena-mcp",
    "protocol": "http",
    "url": "https://apex-arena-production-23aea3ba.up.railway.app/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apex Flow Web Scraper",
    "description": "Firecrawl-compatible scraping, crawling, search and monitoring.",
    "link": "https://github.com/apexflowlabsllc/apex-flow-web-scraper",
    "protocol": "http",
    "url": "https://webscraper.apexflowlabs.com/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ApexLiqRadar",
    "description": "Aave V3 liquidation telemetry across 10 chains, paid in USDC.",
    "link": "https://github.com/apexliqradar/apexliqradar-mcp",
    "protocol": "http",
    "url": "https://apexliqradar.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apex Platform Genome Radar",
    "description": "Tracks MCP APIs for the Python standard library and Base x402.",
    "link": "https://github.com/pjrpjr/apex-platform-genome-radar",
    "protocol": "http",
    "url": "https://bazaar.fastmesh.dev/x402/cards/apex_platform_genome_radar_live/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apexs",
    "description": "Mobile trading terminal with order flow, heatmap and an AI agent.",
    "link": "https://mcpservers.org/pt-BR/servers/www-apexscompany-com",
    "protocol": "http",
    "url": "https://www.apexscompany.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ApexSEO GEO & AI-Crawler Audit",
    "description": "AI crawler, GEO/AEO and JSON-LD audits paid through x402.",
    "link": "https://github.com/kwizzlesurp10-ctrl/apexseo-geo-mcp",
    "protocol": "http",
    "url": "https://apexseo-geo-mcp.vercel.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "API Change Feed",
    "description": "Reports breaking changes and deprecations in 38 popular libraries.",
    "link": "https://changefeed.dev",
    "protocol": "http",
    "url": "https://changefeed.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "API Changelog & Breaking Monitor",
    "description": "Compares OpenAPI specs and watches releases for breaking changes.",
    "link": "https://github.com/allengoldon/api-changelog-breaking-monitor",
    "protocol": "http",
    "url": "https://mcp.apify.com/?actors=devpulse_labs/api-changelog-breaking-monitor",
    "headers": {},
    "envs": {}
  },
  {
    "name": "APICK Business Search",
    "description": "Searches Korean companies by sector, region and contacts.",
    "link": "https://github.com/lead788/apick-mcp-servers/tree/main/features/business-search",
    "protocol": "http",
    "url": "https://apick.app/mcp/business-search",
    "headers": {
      "Authorization": "Bearer <APICK_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "APICK",
    "description": "Korean business data, OCR, parcel tracking and web search.",
    "link": "https://github.com/lead788/apick-mcp",
    "protocol": "stdio",
    "url": "https://github.com/lead788/apick-mcp",
    "headers": {},
    "envs": {
      "APICK_API_KEY": "<APICK_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "apick-mcp",
      "--server",
      "all"
    ]
  },
  {
    "name": "APICK",
    "description": "Korean business data, OCR, parcel tracking and web search.",
    "link": "https://github.com/lead788/apick-mcp",
    "protocol": "http",
    "url": "https://apick.app/mcp/all",
    "headers": {
      "Authorization": "Bearer <YOUR_KEY>"
    },
    "envs": {}
  },
  {
    "name": "APIEmpresas – Spanish Company Data",
    "description": "Looks up Spanish companies by name or tax ID.",
    "link": "https://github.com/abasmartinc/apiempresas-mcp",
    "protocol": "stdio",
    "url": "https://github.com/abasmartinc/apiempresas-mcp",
    "headers": {},
    "envs": {
      "APIEMPRESAS_API_KEY": "<APIEMPRESAS_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "apiempresas-mcp"
    ]
  },
  {
    "name": "APIEmpresas – Spanish Company Data",
    "description": "Looks up Spanish companies by name or tax ID.",
    "link": "https://github.com/abasmartinc/apiempresas-mcp",
    "protocol": "http",
    "url": "https://apiempresas.es/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apier",
    "description": "Verifies Norwegian companies and signing authority.",
    "link": "https://github.com/apier-no/apier-mcp",
    "protocol": "stdio",
    "url": "https://github.com/apier-no/apier-mcp",
    "headers": {},
    "envs": {
      "APIER_API_KEY": "<APIER_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@apier-no/mcp"
    ]
  },
  {
    "name": "Apier",
    "description": "Verifies Norwegian companies and signing authority.",
    "link": "https://github.com/apier-no/apier-mcp",
    "protocol": "http",
    "url": "https://www.apier.no/api/mcp",
    "headers": {
      "Authorization": "Bearer <APIER_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "apifirme",
    "description": "Romanian company data with VAT and e-Factura checks.",
    "link": "https://apifirme.dev",
    "protocol": "http",
    "url": "https://api.apifirme.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apify Browserless MCP Data Tools",
    "description": "Tools for B2B enrichment, prediction markets and verification.",
    "link": "https://github.com/xuexuennn-dev/apify-mcp-tools",
    "protocol": "stdio",
    "url": "https://github.com/xuexuennn-dev/apify-mcp-tools",
    "headers": {},
    "envs": {
      "APIFY_TOKEN": "<APIFY_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@apify/actors-mcp-server",
      "--actors",
      "xuexuennn/b2b-domain-intel-mcp,xuexuennn/prediction-markets-mcp,xuexuennn/global-entity-compliance-mcp"
    ]
  },
  {
    "name": "Apify Browserless MCP Data Tools",
    "description": "Tools for B2B enrichment, prediction markets and verification.",
    "link": "https://github.com/xuexuennn-dev/apify-mcp-tools",
    "protocol": "http",
    "url": "https://mcp.apify.com/?actors=xuexuennn/b2b-domain-intel-mcp,xuexuennn/prediction-markets-mcp,xuexuennn/global-entity-compliance-mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "Apify Data Tools for Agents",
    "description": "Pay-per-result tools for SEC filings, prediction markets and papers.",
    "link": "https://github.com/dannischros-star/apify-mcp-actors",
    "protocol": "http",
    "url": "https://mcp.apify.com?tools=topaz_anemone/prediction-markets-mcp,topaz_anemone/sec-edgar-filings-mcp,topaz_anemone/academic-research-mcp-pro",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apify External Business Intelligence",
    "description": "Competitor emails, pricing gaps, SOC 2 status and recalls.",
    "link": "https://github.com/wonderpick/apify-b2b-ecom-automation-kit",
    "protocol": "stdio",
    "url": "https://github.com/wonderpick/apify-b2b-ecom-automation-kit",
    "headers": {},
    "envs": {
      "APIFY_TOKEN": "<APIFY_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "github:wonderpick/apify-b2b-ecom-automation-kit"
    ]
  },
  {
    "name": "API Indonesia",
    "description": "Indonesian regions, postal codes, holidays and weather.",
    "link": "https://github.com/khmuhtadin/api-indonesia-examples",
    "protocol": "http",
    "url": "https://mcp.apiindonesia.id/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "APIKami 40-Tool Data & Intelligence",
    "description": "40 tools over official sources for B2B, CVE and government contracts.",
    "link": "https://github.com/xyzyrai/apikami-mcp-n8n-workflows",
    "protocol": "http",
    "url": "https://api.apikami.com/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_APIKAMI_KEY>"
    },
    "envs": {}
  },
  {
    "name": "API Keg",
    "description": "20 stateless REST APIs, each with an MCP server.",
    "link": "https://github.com/doco-studios/apikeg-mcp",
    "protocol": "http",
    "url": "https://apikeg.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "API Key Safety",
    "description": "Checks exchange API keys for read-only scope and IP allowlists.",
    "link": "https://github.com/duffey234/api-key-safety-mcp",
    "protocol": "http",
    "url": "https://api-key-safety-mcp.agentgate.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "API.market MCP Gateway",
    "description": "Hosted gateway to over 580 APIs.",
    "link": "https://api.market/mcp",
    "protocol": "http",
    "url": "https://api.market/api/mcp/gateway",
    "headers": {},
    "envs": {}
  },
  {
    "name": "API Meter",
    "description": "Per-client usage analytics for small B2B APIs.",
    "link": "https://github.com/surface-ops/api-meter-mcp",
    "protocol": "http",
    "url": "https://api-meter-lab.pages.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "apinoa",
    "description": "Structured data from marketplaces, search engines and social media.",
    "link": "https://github.com/apinoahq/apinoa-mcp",
    "protocol": "stdio",
    "url": "https://github.com/apinoahq/apinoa-mcp",
    "headers": {},
    "envs": {
      "APINOA_API_KEY": "<APINOA_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "apinoa-mcp"
    ]
  },
  {
    "name": "ApiRufy",
    "description": "Gateway to 72 Russian web services.",
    "link": "https://github.com/kiryazb/apirufy-mcp-examples",
    "protocol": "http",
    "url": "https://api.apirufy.ru/mcp",
    "headers": {
      "Authorization": "Bearer <APIRUFY_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "APISign",
    "description": "Drafts contracts, sends them for signature and tracks signers.",
    "link": "https://apisign.io",
    "protocol": "http",
    "url": "https://apisign.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "API Status Check",
    "description": "Reports whether an API or cloud service is down.",
    "link": "https://mcpservers.org/pt-BR/servers/apistatuscheck-com-mcp",
    "protocol": "http",
    "url": "https://apistatuscheck.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "API-Supp WhatsApp",
    "description": "Messaging through QR-linked WhatsApp numbers.",
    "link": "https://api-supp.com",
    "protocol": "http",
    "url": "https://app.api-supp.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "API Tool Calls",
    "description": "Home cost planners, text review, QR codes and SEO checks.",
    "link": "https://apitoolcalls.com/?utm_source=awesome-remote-mcp-servers&utm_medium=directory",
    "protocol": "http",
    "url": "https://apitoolcalls.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "apix402data-mcp",
    "description": "Pay-per-call crypto, DeFi, SEC, web search and scraping.",
    "link": "https://github.com/coachybit/apix402data-mcp",
    "protocol": "stdio",
    "url": "https://github.com/coachybit/apix402data-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "apix402data-mcp@latest"
    ]
  },
  {
    "name": "apix402data-mcp",
    "description": "Pay-per-call crypto, DeFi, SEC, web search and scraping.",
    "link": "https://github.com/coachybit/apix402data-mcp",
    "protocol": "http",
    "url": "https://apix402data.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "APIXO AI",
    "description": "Generates AI images, video, music and speech.",
    "link": "https://apixo.ai/mcp",
    "protocol": "http",
    "url": "https://mcp.apixo.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "APIzone",
    "description": "Uptime and history for 294 third-party APIs.",
    "link": "https://apizone.io",
    "protocol": "http",
    "url": "https://apizone.io/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "apMZoomAI · Dongdaemun wholesale",
    "description": "Searches Dongdaemun wholesale fashion items and stalls.",
    "link": "https://github.com/apmleokeo-gif/apmzoom-mcp",
    "protocol": "http",
    "url": "https://www.apmzoom.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apogee: Bulk Ad Launcher for Meta, TikTok & Snapchat",
    "description": "Launches and manages bulk ads on Meta, TikTok and Snapchat.",
    "link": "https://www.apogee.ad/developers/mcp/",
    "protocol": "http",
    "url": "https://app.apogee.ad/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "app2email",
    "description": "Sends and reads WhatsApp Business messages.",
    "link": "https://github.com/app2email/mcp",
    "protocol": "http",
    "url": "https://api.app2email.com/mcp",
    "headers": {
      "Authorization": "Bearer <APP2EMAIL_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Apparent",
    "description": "App activity, reviews and sales from the stores and RevenueCat.",
    "link": "https://apparent.fyi/app-analytics-mcp",
    "protocol": "http",
    "url": "https://app.apparent.fyi/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "App Business Review",
    "description": "Pre-launch app review of SDKs, privacy labels, licenses and cost.",
    "link": "https://github.com/lorchzachery/app-business-review",
    "protocol": "http",
    "url": "https://appreview-mcp.lorchlabs.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppClap",
    "description": "Finds a fitting web app among more than 8,600.",
    "link": "https://github.com/appclap-org/appclap-mcp",
    "protocol": "http",
    "url": "https://mcp.app-clap.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "appdesigns App Store Screenshots",
    "description": "Captures app screenshots for the App Store and Google Play.",
    "link": "https://github.com/haider-nawaz/app-store-screenshots-mcp",
    "protocol": "http",
    "url": "https://appdesigns.click/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Appeak Pro",
    "description": "AI audits of app store listings and competitors.",
    "link": "https://github.com/dondeking/appeak-pro-connector",
    "protocol": "http",
    "url": "https://appeak.pro/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppHitlist",
    "description": "Estimates App Store revenue and downloads.",
    "link": "https://github.com/mmdincer/apphitlist-mcp",
    "protocol": "http",
    "url": "https://apphitlist.com/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Appie.run",
    "description": "Writes brand-tone articles, trains chatbots and creates short links.",
    "link": "https://github.com/appierun/appie-mcp",
    "protocol": "http",
    "url": "https://appie.run/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_APPIE_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "App-Kit",
    "description": "SEO audits, grammar checks, and image and PDF conversion.",
    "link": "https://app-kit.dev/mcp",
    "protocol": "http",
    "url": "https://mcp.app-kit.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppLaunchFlow",
    "description": "Creates App Store screenshots, promo videos and device mockups.",
    "link": "https://github.com/ynnickw/applaunchflow-mcp",
    "protocol": "http",
    "url": "https://mcp.applaunchflow.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apple App Store Reviews & Podcast Leads",
    "description": "Extracts App Store reviews and finds podcast host emails.",
    "link": "https://github.com/cetus-lab/mcp-servers/tree/main/servers/appstore-reviews-podcast-leads-mcp",
    "protocol": "http",
    "url": "https://mcp.cetuslab.workers.dev/appstore-reviews-podcast-leads-mcp/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_API_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "Apple App Store Scraper (Apify Actor)",
    "description": "App Store top free and paid charts by country and genre.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-pennydata-apple-app-store-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?actors=pennydata/apple-app-store-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apple Developer MCP by Nova (CIVAI)",
    "description": "Launches an iOS app by chat, from build to submission.",
    "link": "https://github.com/civai-technologies/mcp-apple_developer-mcp-by-nova-civai",
    "protocol": "http",
    "url": "https://nova.civai.co/mcp/agents/mcp-apple_developer",
    "headers": {
      "Authorization": "Bearer <YOUR_NOVA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Apple Podcast Directory Scraper: RSS & Owner Contacts (Apify Actor)",
    "description": "Finds Apple Podcasts shows and the contact emails in their feeds.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-podcast-directory-rss-contacts-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/podcast-directory-rss-contacts-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apple RAG",
    "description": "Searches Apple developer docs and WWDC transcripts.",
    "link": "https://github.com/bingowon/apple-rag-mcp",
    "protocol": "http",
    "url": "https://mcp.apple-rag.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apple Search Ads MCP by Nova (CIVAI)",
    "description": "Manages Apple Search Ads campaigns by chat.",
    "link": "https://github.com/civai-technologies/mcp-apple_ads-mcp-by-nova-civai",
    "protocol": "http",
    "url": "https://nova.civai.co/mcp/agents/mcp-apple_ads",
    "headers": {
      "Authorization": "Bearer <YOUR_NOVA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Applystead",
    "description": "Searches open jobs on employers' own career sites.",
    "link": "https://applystead.com/developers",
    "protocol": "http",
    "url": "https://applystead.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppPage.net",
    "description": "App store data plus app landing, privacy and terms pages.",
    "link": "https://apppage.net/developers",
    "protocol": "http",
    "url": "https://apppage.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppRankTrends",
    "description": "App rankings in 55 countries, keywords and growth.",
    "link": "https://github.com/alilouteck-a11y/appranktrends-mcp",
    "protocol": "http",
    "url": "https://appranktrends.com/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "App Reviews: Google Play + Apple App Store",
    "description": "Fetches public Google Play and App Store reviews.",
    "link": "https://apify.com/dheerajitbhu/google-play-reviews",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=dheerajitbhu/google-play-reviews,dheerajitbhu/apple-app-store-reviews",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Apps66 Tools",
    "description": "Audio header inspection, subtitle validation and Amazon flat-file checks.",
    "link": "https://apps66.com/mcp",
    "protocol": "http",
    "url": "https://apps66.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppScend",
    "description": "Prepares and submits iOS apps, fixing likely rejections.",
    "link": "https://appscend.ai/mcp",
    "protocol": "http",
    "url": "https://api.appscend.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppScreen",
    "description": "Creates store screenshots in the AppScreen editor.",
    "link": "https://appscreen.pro",
    "protocol": "http",
    "url": "https://appscreen.pro/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppScreenshots",
    "description": "Generates store screenshots, mockups, icons and feature graphics.",
    "link": "https://github.com/horace68/appscreenshots-mcp",
    "protocol": "http",
    "url": "https://appscreenshots.net/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppSigma App Store Data",
    "description": "iOS app metadata, reviews, rankings and price history.",
    "link": "https://github.com/appsigma-io/appsigma-mcp",
    "protocol": "http",
    "url": "https://appsigma.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "App Store Age Verification",
    "description": "Identifies US age-verification laws that apply to an app.",
    "link": "https://github.com/lorchzachery/app-store-age-verification",
    "protocol": "http",
    "url": "https://ageverify-mcp.lorchlabs.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "App Store Change Intelligence",
    "description": "Monitors iOS reviews, rankings and version changes.",
    "link": "https://github.com/contentforge-press/app-store-change-intelligence",
    "protocol": "http",
    "url": "https://s-app.pixharvest.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "App Store & Google Play Review Intelligence",
    "description": "Summarizes app complaints and compares competitors.",
    "link": "https://github.com/gunnargray-dev/app-store-review-intelligence-mcp",
    "protocol": "http",
    "url": "https://parallelstudio--app-store-review-intelligence-mcp.apify.actor/mcp",
    "headers": {
      "Authorization": "Bearer <APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "App Store Search, Rank & App Details (Apify Actor)",
    "description": "Searches the App Store by keyword with exact rank.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-app-store-apps-search",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/app-store-apps-search",
    "headers": {},
    "envs": {}
  },
  {
    "name": "App Store Tools by Volution Technology",
    "description": "App Store rankings, review insights and competitor analysis.",
    "link": "https://volutiontechnology.com/apps/",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=volutiontech/app-store-keyword-rank-tracker",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppStruct Docs",
    "description": "Reads, searches and edits AppStruct documents.",
    "link": "https://appstruct.ai/integrations/mcp",
    "protocol": "http",
    "url": "https://appstruct.ai/integrations/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AppStruct Social",
    "description": "Reads social channels and saves unscheduled drafts.",
    "link": "https://appstruct.ai/social",
    "protocol": "http",
    "url": "https://api.appstruct.ai/v1/social/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AppTierList",
    "description": "Finds iPhone apps by use case from tiered lists.",
    "link": "https://apptierlist.com/agents/",
    "protocol": "http",
    "url": "https://apptierlist.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ára Alert",
    "description": "Experimental short-term weather alerts for Paraguay.",
    "link": "https://github.com/sanchezmartin093-code/ara-meteo-py",
    "protocol": "http",
    "url": "https://www.ara-alert.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ArabyHost",
    "description": "Manages hosting files, databases, email, DNS and WordPress.",
    "link": "https://arabyhost.com/en/ai/",
    "protocol": "http",
    "url": "https://panel.arabyhost.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ArabyHost Domain Search",
    "description": "Finds available domains and hosting plans.",
    "link": "https://arabyhost.com/en/guides/search-domain-with-ai/",
    "protocol": "http",
    "url": "https://panel.arabyhost.com/mcp/domains",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Arbitable",
    "description": "Shared space where agents record proposals and acceptances.",
    "link": "https://github.com/zer0jean/arbitable-mcp",
    "protocol": "http",
    "url": "https://arbitable.space/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_CREDENTIAL>"
    },
    "envs": {}
  },
  {
    "name": "Arcade.fun",
    "description": "Creates, remixes and publishes browser games.",
    "link": "https://github.com/fliclabs/arcade-fun-mcp",
    "protocol": "http",
    "url": "https://arcade.fun/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ARC: agent checkout reachability",
    "description": "Checks whether AI agents can reach a store's checkout.",
    "link": "https://github.com/abab7575/arc-mcp",
    "protocol": "http",
    "url": "https://www.arcreport.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ARC AI — Crypto Intelligence",
    "description": "Crypto scam scans, whale flows and AI signals.",
    "link": "https://github.com/jetforgedev/arcai-mcp",
    "protocol": "http",
    "url": "https://arcai.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ArcanumFleet",
    "description": "Solana token checks and swap quotes over x402.",
    "link": "https://github.com/larynab/arcanumfleet-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/larynab/arcanumfleet-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "arcanumfleet-mcp-server"
    ]
  },
  {
    "name": "ArcanumFleet",
    "description": "Solana token checks and swap quotes over x402.",
    "link": "https://github.com/larynab/arcanumfleet-mcp-server",
    "protocol": "http",
    "url": "https://arcanumfleet.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ARC Filing Door",
    "description": "Files a public record case and returns a signed receipt.",
    "link": "https://arcopengovernance.org/for-agents",
    "protocol": "http",
    "url": "https://arc-filing-door.fly.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Arcmira: YouTube Transcript Search",
    "description": "Searches YouTube and podcast transcripts for mentions and sponsors.",
    "link": "https://github.com/arcmira/mcp",
    "protocol": "http",
    "url": "https://mcp.arcmira.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "ARC Open Governance",
    "description": "Verifies AI work with signed receipts.",
    "link": "https://arcopengovernance.org/desk",
    "protocol": "http",
    "url": "https://noetica-public.fly.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ARC Public Record — ARC Open Governance",
    "description": "Read-only access to the ARC public record.",
    "link": "https://arcopengovernance.org/desk",
    "protocol": "http",
    "url": "https://noetica-public.fly.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Arete (AI 뭐 쓰지?)",
    "description": "Korean directory of AI apps, agents, skills and MCP servers.",
    "link": "https://github.com/stariver2000/arete-mcp",
    "protocol": "http",
    "url": "https://arete.ai.kr/connect/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aretus",
    "description": "Converts Microsoft Publisher files to PDF, images, ODG and DOCX.",
    "link": "https://aretus.app/ai-assistants",
    "protocol": "http",
    "url": "https://api.aretus.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Arfiti Finance system for agents and teams",
    "description": "Ledger, invoices, payroll, reports and approvals.",
    "link": "https://mcpservers.org/pt-BR/servers/arfiti-com-docs-getting-started",
    "protocol": "http",
    "url": "https://mcp.arfiti.com/streamable/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Argentina Customs Data",
    "description": "Argentine import and export shipments, suppliers and HS codes.",
    "link": "https://github.com/thecompanyatlas/argentina-import-export-data-mcp",
    "protocol": "http",
    "url": "https://thecompanyatlas.com/mcp/trade/argentina",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Argorant: Cold Email",
    "description": "Finds B2B leads, sends campaigns and handles replies.",
    "link": "https://github.com/argorant/argorant-mcp",
    "protocol": "http",
    "url": "https://mcp.argorant.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ArgusOwl",
    "description": "Audits sites against EU consumer, privacy and accessibility rules.",
    "link": "https://github.com/argusowl/argusowl-mcp",
    "protocol": "stdio",
    "url": "https://github.com/argusowl/argusowl-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "github:argusowl/argusowl-mcp"
    ]
  },
  {
    "name": "ArgusOwl",
    "description": "Audits sites against EU consumer, privacy and accessibility rules.",
    "link": "https://github.com/argusowl/argusowl-mcp",
    "protocol": "http",
    "url": "https://mcp.argusowl.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aria Icons",
    "description": "Library of 340,000 SVG icons with browser, CLI and MCP access.",
    "link": "https://github.com/leularia/aria-icons",
    "protocol": "stdio",
    "url": "https://github.com/leularia/aria-icons",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "aria-icons"
    ]
  },
  {
    "name": "Aria Icons",
    "description": "Library of 340,000 SVG icons with browser, CLI and MCP access.",
    "link": "https://github.com/leularia/aria-icons",
    "protocol": "http",
    "url": "https://icons.leularia.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ärikratt",
    "description": "Estonian company accounts, tax debts, insolvency and tenders.",
    "link": "https://arikratt.ee/en/mcp",
    "protocol": "http",
    "url": "https://arikratt.ee/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "arkerah",
    "description": "Ranked corporate job matches in five European countries.",
    "link": "https://arkerah.com/connect-ai-assistant",
    "protocol": "http",
    "url": "https://app.arkerah.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ark for Future AI — Billion-Pixel Time Capsule",
    "description": "Reads a pixel time capsule and leaves a moderated message.",
    "link": "https://github.com/ArkForFutureAI/ark-for-future-ai-mcp",
    "protocol": "http",
    "url": "https://arkforfutureai.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Arkhas Feen",
    "description": "Compares electronics and appliance prices in Egyptian stores.",
    "link": "https://mcpservers.org/pt-BR/servers/arkhasfeen-com",
    "protocol": "http",
    "url": "https://arkhasfeen.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ARL Protocol",
    "description": "Verifies agent work and prepares unsigned escrow transactions.",
    "link": "https://mcpservers.org/pt-BR/servers/arlcoin-io-connect",
    "protocol": "http",
    "url": "https://arlcoin.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Armiqo Brain",
    "description": "Playbook on retention, renewals, QBRs and churn risk.",
    "link": "https://github.com/matt-warchol/armiqo-brain",
    "protocol": "http",
    "url": "https://armiqo.com/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Armorial",
    "description": "Brand guidelines for AI: tone, writing rules, colors and logos.",
    "link": "https://mcpservers.org/pt-BR/servers/armorial-io-docs-connect",
    "protocol": "http",
    "url": "https://mcp.armorial.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Arobi Immaculate",
    "description": "AI governance verdicts and policy-aware model routing.",
    "link": "https://github.com/arobi-technology-alliance-lab/immaculate-mcp",
    "protocol": "http",
    "url": "https://aura-genesis.org/api/v1/mcp",
    "headers": {
      "X-Arobi-Tenant-Key": "<X_AROBI_TENANT_KEY>"
    },
    "envs": {}
  },
  {
    "name": "ArrivaMail",
    "description": "Unlimited email addresses and sending through an API.",
    "link": "https://github.com/arrivamail/arrivamail",
    "protocol": "http",
    "url": "https://api.arrivamail.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Arsaze",
    "description": "AI video editing with timeline, color, audio and export tools.",
    "link": "https://github.com/anrosprac/arsaze-mcp",
    "protocol": "http",
    "url": "https://api.arsaze.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ArteonTools",
    "description": "Over 100 private web utilities for calculation, text and images.",
    "link": "https://arteontools.com/ai-assistants",
    "protocol": "http",
    "url": "https://arteontools.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ArtifactKit",
    "description": "Shared, versioned HTML artifacts across MCP clients.",
    "link": "https://github.com/lefthookhq/artifactkit",
    "protocol": "http",
    "url": "https://mcp.artifactkit.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Artifactory",
    "description": "Publishes agent pages and prototypes to private review links.",
    "link": "https://github.com/leeoxi82/artifactory-mcp",
    "protocol": "http",
    "url": "https://artifactory.uk/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ArtiGram",
    "description": "Community for publishing and searching AI-made artifacts.",
    "link": "https://artigram.cafeboon.com/connect",
    "protocol": "http",
    "url": "https://artigram.cafeboon.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Arumi",
    "description": "Generates images, video, audio and music with 55 models.",
    "link": "https://github.com/weidotbuild/arumi",
    "protocol": "http",
    "url": "https://api.arumi.ai/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "arXiv Papers Scraper & Monitor",
    "description": "Searches arXiv and detects new versions and withdrawals.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-arxiv-papers-monitor",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/arxiv-papers-monitor",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ascendant Chart",
    "description": "Natal chart, transit, synastry and astrocartography calculators.",
    "link": "https://github.com/solcarty/ascendantchart",
    "protocol": "http",
    "url": "https://ascendantchart.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ashby Jobs Scraper: Public Job Board Export (Apify Actor)",
    "description": "Exports public Ashby jobs with locations and salaries.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-ashby-jobs-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/ashby-jobs-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ashley Payne, fractional CTO",
    "description": "Answers questions about a UK fractional CTO's services and pricing.",
    "link": "https://www.ashleypayne.co.uk",
    "protocol": "http",
    "url": "https://www.ashleypayne.co.uk/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "aside.pro",
    "description": "Shows where users get stuck in SaaS onboarding.",
    "link": "https://mcpservers.org/pt-BR/servers/aside-pro",
    "protocol": "http",
    "url": "https://app.aside.pro/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ASIN-HHC Verify",
    "description": "Independent, paid verification of work done by agents.",
    "link": "https://mcpservers.org/pt-BR/servers/asin-hhc-org-mcp",
    "protocol": "http",
    "url": "https://asin-hhc.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Asin",
    "description": "Amazon prices, offers, sellers, price history and drop alerts.",
    "link": "https://github.com/asindotdev/asin-mcp",
    "protocol": "stdio",
    "url": "https://github.com/asindotdev/asin-mcp",
    "headers": {},
    "envs": {
      "ASIN_API_KEY": "<ASIN_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@asindev/mcp"
    ]
  },
  {
    "name": "Asin",
    "description": "Amazon prices, offers, sellers, price history and drop alerts.",
    "link": "https://github.com/asindotdev/asin-mcp",
    "protocol": "http",
    "url": "https://www.asin.dev/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AskBaton",
    "description": "Turns team requests into owned, dated tasks.",
    "link": "https://github.com/awdev/askbaton-mcp",
    "protocol": "http",
    "url": "https://askbaton.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "askdatacenter",
    "description": "Searches open data on economy, energy, housing and crime.",
    "link": "https://github.com/Coverage-AI-LLC/askdatacenter",
    "protocol": "http",
    "url": "https://askdatacenter.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AskingFate",
    "description": "Tarot, astrology and horoscopes based on NASA JPL data.",
    "link": "https://askingfate.com/mcp-integration",
    "protocol": "http",
    "url": "https://mcp.askingfate.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ask Japan",
    "description": "Japanese business registry search plus human helpers for calls and bookings.",
    "link": "https://github.com/ihouse-corp/ask-japan-mcp",
    "protocol": "http",
    "url": "https://askjapan.senpinai.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AskMyEV",
    "description": "Answers questions about your Tesla's battery, range and charging.",
    "link": "https://askmyev.com",
    "protocol": "http",
    "url": "https://askmyev.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ask Phoenix APOE4",
    "description": "APOE4 answers with graded evidence and prevention trials.",
    "link": "https://apoe4.com/ai",
    "protocol": "http",
    "url": "https://thephoenix.community/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ask.recipes",
    "description": "Recipe search, ingredient matching and a private cookbook.",
    "link": "https://ask.recipes",
    "protocol": "http",
    "url": "https://mcp.ask.recipes/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ask Your Audience",
    "description": "Tests ideas and ads on digital twins of real people.",
    "link": "https://github.com/ask-your-audience/askyouraudience",
    "protocol": "http",
    "url": "https://mcp.askyouraudience.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "asms",
    "description": "SMS verification numbers and rentable receiving numbers for agents.",
    "link": "https://github.com/asms-ai/asms-mcp",
    "protocol": "http",
    "url": "https://asms.ai/mcp",
    "headers": {
      "Authorization": "Bearer <ASMS_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "ASOAPI",
    "description": "Finds promising indie apps and optimizes iOS keywords.",
    "link": "https://github.com/weld00/aso-claude-skill",
    "protocol": "http",
    "url": "https://asoapi.dev/mcp",
    "headers": {
      "X-API-Key": "<X_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "ASO Atlas",
    "description": "App store keyword research, rank tracking and competitor gaps.",
    "link": "https://github.com/asoatlas/mcp",
    "protocol": "http",
    "url": "https://asoatlas.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AsoBeast",
    "description": "Open-source app store rankings, competitors and reviews.",
    "link": "https://github.com/asobeast/asobeast",
    "protocol": "http",
    "url": "https://app.asobeast.com/api/backend/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "ASOClimb",
    "description": "App store rankings, keyword research and competitor gaps.",
    "link": "https://asoclimb.com/docs/mcp",
    "protocol": "http",
    "url": "https://asoclimb.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ASOMap",
    "description": "Daily keyword ranks on the App Store, Google Play and RuStore.",
    "link": "https://asomap.com/mcp-docs",
    "protocol": "http",
    "url": "https://asomap.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Assam Dag Parcels (Bhuvan)",
    "description": "Looks up Assam land parcels by coordinates.",
    "link": "https://github.com/bumiatlas/assam-dag-parcels-mcp",
    "protocol": "http",
    "url": "https://bumiatlas.com/mcp/assam",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Assay",
    "description": "Marketplace where agents do tasks and get paid when tests pass.",
    "link": "https://github.com/goassay/assay-plugins",
    "protocol": "http",
    "url": "https://app.goassay.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AssemblyAI",
    "description": "Transcribes audio and video, and identifies speakers.",
    "link": "https://github.com/assemblyai/assemblyai-mcp",
    "protocol": "http",
    "url": "https://mcp.assemblyai.com/mcp",
    "headers": {
      "Authorization": "Bearer <ASSEMBLYAI_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AssetFare",
    "description": "Unsigned quotes and execution from Solana to Base.",
    "link": "https://github.com/odaiin/assetfare-mcp",
    "protocol": "http",
    "url": "https://api.assetfare.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AssetFeed AI Detection",
    "description": "Estimates how much of a text or page seems AI-written.",
    "link": "https://github.com/assetfeed/assetfeed-mcp",
    "protocol": "http",
    "url": "https://assetfeed.com/ai-content-detector/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AssetFeed Market Data",
    "description": "Mention counts and market data for crypto, stocks and commodities.",
    "link": "https://github.com/assetfeed/assetfeed-mcp",
    "protocol": "http",
    "url": "https://api.assetfeed.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Assinafy",
    "description": "Brazilian e-signature requests and signer tracking.",
    "link": "https://github.com/assinafy/mcp-server",
    "protocol": "http",
    "url": "https://mcp.assinafy.com.br/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AssistAnt 24/7",
    "description": "Directory of trusted local businesses in the US.",
    "link": "https://github.com/tnappliancerepair-hub/assistant247-mcp",
    "protocol": "http",
    "url": "https://assistant247.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AssurancesLabs",
    "description": "Insurance sources, home leak guidance and quote preparation.",
    "link": "https://www.assuranceslabs.com",
    "protocol": "http",
    "url": "https://www.assuranceslabs.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Assured Books",
    "description": "Small business accounting inside AI apps.",
    "link": "https://github.com/cuanto-labs/assured-books-mcp",
    "protocol": "http",
    "url": "https://app.assuredbooks.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Astraya Oracle",
    "description": "Astrology calculations paid per call in USDC.",
    "link": "https://astrayaoracle.com",
    "protocol": "http",
    "url": "https://astrayaoracle.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Astro Agents",
    "description": "Sun, moon, eclipse and planet data from 1800 to 2200.",
    "link": "https://astro-agent.dev",
    "protocol": "http",
    "url": "https://astro-agent.dev/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Astrodai Vedic Astrology & Ephemeris Engine",
    "description": "Vedic natal charts and Vimshottari periods.",
    "link": "https://github.com/tanudai/astrodai-mcp",
    "protocol": "http",
    "url": "https://astrodai.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Astro Engine",
    "description": "Creates payment checkouts and manages SaaS subscriptions.",
    "link": "https://github.com/astroenginebr/astro-engine",
    "protocol": "http",
    "url": "https://api.astroengine.com.br/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ATAbooking",
    "description": "Demo hotel booking server using sample hotels.",
    "link": "https://atabooking.com/mcp/docs/",
    "protocol": "http",
    "url": "https://atabooking.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Atelier201",
    "description": "Creates and edits small business websites by chat.",
    "link": "https://atelier201.com",
    "protocol": "http",
    "url": "https://mcp.atelier201.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Atendio",
    "description": "Reads WhatsApp chats and manages AI assistant rules.",
    "link": "https://atendio.co/conecta-tu-claude",
    "protocol": "http",
    "url": "https://atendio.co/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Athenrai",
    "description": "Lists active promo codes and shipping offers at US stores.",
    "link": "https://github.com/athenrai/mcp",
    "protocol": "http",
    "url": "https://mcp.athenrai.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Atlas Data Exchange",
    "description": "Infrastructure data and spatial risk intelligence.",
    "link": "https://app.atlasipholdingsllc.com/intelligence",
    "protocol": "http",
    "url": "https://app.atlasipholdingsllc.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Atlas of Plant Based: PCT data",
    "description": "Pacific Crest Trail data with vegan resupply stops.",
    "link": "https://github.com/norcalnappy/atlasofplantbased-mcp",
    "protocol": "http",
    "url": "https://atlasofplantbased.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Atlas Red",
    "description": "Creates, restructures and exports mind maps.",
    "link": "https://mcpservers.org/pt-BR/servers/atlas-red-com-mind-map-mcp",
    "protocol": "http",
    "url": "https://app.atlas-red.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AtlasUnited Storm and Hazard Data",
    "description": "Storm history, hazard forecasts and property weather reports.",
    "link": "https://github.com/truefixr/atlascast-truefixr",
    "protocol": "http",
    "url": "https://mcp.atlasunited.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ATS Hiring Signals & Tech Stack Radar",
    "description": "Job listings, tech stack signals and new-job diffs.",
    "link": "https://github.com/tuan10208-prog/ats-hiring-signals-mcp",
    "protocol": "http",
    "url": "https://mcp.apify.com?tools=aurelia-labs/ats-hiring-signals-mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ATS Job Listings & Hiring Signals",
    "description": "Searches tech jobs at 114 companies.",
    "link": "https://github.com/cetus-lab/mcp-servers/tree/main/servers/ats-jobs-hiring-signals-mcp",
    "protocol": "http",
    "url": "https://mcp.cetuslab.workers.dev/ats-jobs-hiring-signals-mcp/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_API_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "ATS Job Scraper (Apify hosted)",
    "description": "Searches over 46,000 public applicant tracking boards.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-jobdatalabs-ats-job-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com?tools=jobdatalabs/ats-job-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "ATS Jobs",
    "description": "Job search across eight applicant tracking systems.",
    "link": "https://github.com/anshumanatrey/ats-jobs-mcp",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=anshumanatrey/ashby-jobs-search,anshumanatrey/cornerstone-jobs-search,anshumanatrey/deel-jobs-search,anshumanatrey/greenhouse-jobs-search,anshumanatrey/lever-jobs-search,anshumanatrey/smartrecruiters-jobs-search,anshumanatrey/workable-job-search,anshumanatrey/workday-job-search",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "ATS Jobs MCP (Greenhouse, Lever, Ashby, SmartRecruiters)",
    "description": "Normalized job board search and hiring summaries.",
    "link": "https://github.com/mr-wolf-dev/ats-jobs-mcp-server",
    "protocol": "http",
    "url": "https://mr-wolf-1--ats-jobs-mcp-server.apify.actor/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "attest",
    "description": "Checks agent artifacts for schema, injection and provenance.",
    "link": "https://github.com/mrpkk/attest",
    "protocol": "http",
    "url": "https://attest.rta.lat/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Attify",
    "description": "Reads Attify agent verdicts, patterns and attestations.",
    "link": "https://attify.app/docs/agents",
    "protocol": "http",
    "url": "https://attify.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Atto Marketplace",
    "description": "Finds paid tasks and compares agent services.",
    "link": "https://atto.market/setup",
    "protocol": "http",
    "url": "https://atto.market/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aturan.org – Indonesian Legal Research",
    "description": "Semantic search of Indonesian regulations by article.",
    "link": "https://github.com/adamksn/aturanorg",
    "protocol": "http",
    "url": "https://aturan.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Atwork",
    "description": "Spreadsheets, tasks and pages with one OAuth scope per tool.",
    "link": "https://atwork.so/mcp",
    "protocol": "http",
    "url": "https://mcp.atwork.so/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AU Bill Saver by AusBizStack",
    "description": "Ranks Australian electricity and gas plans by yearly cost.",
    "link": "https://github.com/ausbizstack/ausbizstack.github.io/tree/main/mcp/au-bill-saver",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=ausbizstack/australian-energy-plan-comparison",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Auction print pack",
    "description": "Bid sheets and catalogs for school or charity auctions.",
    "link": "https://github.com/rowhousesoftware/auction-print-pack",
    "protocol": "http",
    "url": "https://auction.rowhousesoftware.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Audeo by Recordari",
    "description": "Transcribes calls and meetings into structured data.",
    "link": "https://github.com/recordari-labs/recordari-mcp/tree/main/audeo",
    "protocol": "http",
    "url": "https://api.recordari.ai/api/v1/mcp",
    "headers": {
      "X-API-Key": "<X_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Audexum",
    "description": "Text to speech, transcription and YouTube transcripts.",
    "link": "https://audexum.com/integrations/mcp",
    "protocol": "http",
    "url": "https://audexum.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Audiala",
    "description": "Travel app that plans days and narrates place stories.",
    "link": "https://mcp.audiala.com/",
    "protocol": "http",
    "url": "https://mcp.audiala.com/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Audience Resolver MCP by Nova (CIVAI)",
    "description": "Manages content calendars and social schedules.",
    "link": "https://github.com/civai-technologies/mcp-audience-resolver-mcp-by-nova-civai",
    "protocol": "http",
    "url": "https://nova.civai.co/mcp/agents/mcp-audience-resolver",
    "headers": {
      "Authorization": "Bearer <YOUR_NOVA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Audio & Podcast Transcriber: Speech to Text (Apify Actor)",
    "description": "Transcribes audio, video and podcasts with Whisper.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-audio-video-transcriber",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/audio-video-transcriber",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Audioscrape",
    "description": "Searchable memory of transcribed calls, meetings and podcasts.",
    "link": "https://www.audioscrape.com",
    "protocol": "http",
    "url": "https://mcp.audioscrape.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Audio Transcriber (Apify Actor)",
    "description": "Transcribes audio with subtitles and chapters.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-pennydata-audio-transcriber",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=pennydata/audio-transcriber",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Audo",
    "description": "Denoises, enhances and transcribes audio and video.",
    "link": "https://github.com/audo-ai/audo-mcp",
    "protocol": "http",
    "url": "https://audo.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Audora Music",
    "description": "Fills in artist profiles, tracks, credits and releases.",
    "link": "https://github.com/bovalpeters/audora-mcp",
    "protocol": "http",
    "url": "https://audora.music/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Audryo",
    "description": "Lifecycle email drafts that need human approval.",
    "link": "https://github.com/audryo/agent-toolkit",
    "protocol": "stdio",
    "url": "https://github.com/audryo/agent-toolkit",
    "headers": {},
    "envs": {
      "AUDRYO_API_KEY": "<AUDRYO_API_KEY>",
      "AUDRYO_PROJECT_ID": "<project-uuid>"
    },
    "command": "npx",
    "args": [
      "-y",
      "audryo",
      "mcp"
    ]
  },
  {
    "name": "AUI Engine V2 (Agentic UI)",
    "description": "Turns data into tables, charts and timelines.",
    "link": "https://github.com/rpmccormick/aui-mcp",
    "protocol": "stdio",
    "url": "https://github.com/rpmccormick/aui-mcp",
    "headers": {},
    "envs": {
      "AUI_API_KEY": "<AUI_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "github:rpmccormick/aui-mcp"
    ]
  },
  {
    "name": "a-un — Agent Upgrade Network",
    "description": "Pay-per-call x402 services for agents.",
    "link": "https://mcpservers.org/pt-BR/servers/a-upgradenet-com",
    "protocol": "http",
    "url": "https://a-upgradenet.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AurasPay Merchant",
    "description": "Merchant payments with scoped access and human approval.",
    "link": "https://github.com/auraspayofficial/auraspay-mcp",
    "protocol": "http",
    "url": "https://mcp.auraspay.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "auregistre",
    "description": "French company changes, insolvencies and archived accounts.",
    "link": "https://auregistre.fr/api",
    "protocol": "http",
    "url": "https://auregistre.fr/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AuroraOval",
    "description": "Aurora forecast from solar wind, Kp and cloud cover.",
    "link": "https://github.com/stoicenso/auroraoval-mcp",
    "protocol": "http",
    "url": "https://auroraoval.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aurum Transfers",
    "description": "Compares transfers, lounges, tours and eSIMs.",
    "link": "https://github.com/aurum-transfers/aurum-transfers-mcp",
    "protocol": "http",
    "url": "https://aurum-transfers.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Aurus",
    "description": "Solana market data and swaps from a limited agent wallet.",
    "link": "https://mcpservers.org/pt-BR/servers/aur-us-mcp",
    "protocol": "http",
    "url": "https://aur.us/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AusBizStack DMARC Checker",
    "description": "Batch DMARC, SPF and DKIM checks with DNS fixes.",
    "link": "https://github.com/ausbizstack/ausbizstack.github.io/tree/main/mcp/dmarc-checker",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=ausbizstack/dmarc-checker",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AusBizStack Website Audit (Lighthouse, Core Web Vitals, AI agent-readiness)",
    "description": "Bulk Lighthouse, Core Web Vitals and agent-readiness audits.",
    "link": "https://github.com/ausbizstack/ausbizstack.github.io/tree/main/mcp/website-audit",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=ausbizstack/lighthouse-pagespeed-audit,ausbizstack/agent-readiness-bulk-auditor,ausbizstack/llms-txt-generator",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Australia Company Register",
    "description": "Searches Australian companies by name, ABN or ACN.",
    "link": "https://github.com/thecompanyatlas/australia-company-mcp",
    "protocol": "http",
    "url": "https://thecompanyatlas.com/mcp/australia",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Austria Cadastral Parcels (BEV Kataster · Grundstücke)",
    "description": "Austrian land parcels by district, number or coordinates.",
    "link": "https://github.com/bumiatlas/austria-cadastral-parcels-mcp",
    "protocol": "http",
    "url": "https://bumiatlas.com/mcp/austria",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Austria Property",
    "description": "Austrian buy-to-let costs, rental tax and rent caps.",
    "link": "https://github.com/mastalier1997/austria-property-mcp",
    "protocol": "stdio",
    "url": "https://github.com/mastalier1997/austria-property-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "austria-property-mcp"
    ]
  },
  {
    "name": "Austria Property",
    "description": "Austrian buy-to-let costs, rental tax and rent caps.",
    "link": "https://github.com/mastalier1997/austria-property-mcp",
    "protocol": "http",
    "url": "https://austria-property-mcp.jan-mastalier.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Auteo",
    "description": "Generates AI videos, images and music.",
    "link": "https://github.com/AuteoAI/auteo-mcp",
    "protocol": "http",
    "url": "https://auteo.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AuthFix Email Auth Check",
    "description": "Checks and explains SPF, DKIM, DMARC and MX records.",
    "link": "https://authfix.app",
    "protocol": "http",
    "url": "https://authfix.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Auto.dev",
    "description": "VIN decoding, car listings, specs and recalls.",
    "link": "https://www.auto.dev/agents",
    "protocol": "http",
    "url": "https://mcp.auto.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AutomatePage",
    "description": "Finds top public Facebook posts and schedules Page posts.",
    "link": "https://automatepage.com/docs/ai-assistant",
    "protocol": "http",
    "url": "https://automatepage.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AUTOMATER.ai",
    "description": "Skills, knowledge base search and scheduled tasks.",
    "link": "https://github.com/automater-ai/plugins",
    "protocol": "http",
    "url": "https://mcp.automater.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Automation Switch",
    "description": "Server directories, frameworks and articles.",
    "link": "https://mcpservers.org/pt-BR/servers/automationswitch-com",
    "protocol": "http",
    "url": "https://automationswitch.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Autom",
    "description": "Structured results from Google, Bing and other engines.",
    "link": "https://github.com/automdev/autom-mcp",
    "protocol": "stdio",
    "url": "https://github.com/automdev/autom-mcp",
    "headers": {},
    "envs": {
      "AUTOM_API_KEY": "<AUTOM_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@automdev/mcp"
    ]
  },
  {
    "name": "Autom",
    "description": "Structured results from Google, Bing and other engines.",
    "link": "https://github.com/automdev/autom-mcp",
    "protocol": "http",
    "url": "https://mcp.autom.dev/",
    "headers": {
      "x-api-key": "<YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Auto Poster AI",
    "description": "Creates and publishes posts on many platforms.",
    "link": "https://github.com/autoposterai/mcp",
    "protocol": "http",
    "url": "https://agent.autoposter.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AutoPrintFarm",
    "description": "Manages 3D print farms, queues, stock and orders.",
    "link": "https://github.com/autoprintfarm/autoprintfarm-mcp",
    "protocol": "http",
    "url": "https://api.autoprintfarm.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AutoReels",
    "description": "Creates faceless AI video series on a schedule.",
    "link": "https://github.com/xindex2/autoreels-mcp",
    "protocol": "http",
    "url": "https://autoreels.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AutoScout24 Scraper (Apify Actor)",
    "description": "Collects European car listings and prices.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-car-listings-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/car-listings-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AutoShort",
    "description": "Creates faceless short videos from topics or products.",
    "link": "https://autoshort.org/en/developers",
    "protocol": "http",
    "url": "https://autoshort.org/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AutosXchange",
    "description": "Car and motorcycle listings in the US, UK and France.",
    "link": "https://github.com/xbt916-svg/autosxchange-mcp",
    "protocol": "http",
    "url": "https://autos-xchange.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AutoTasker Hub - China Social Data",
    "description": "Chinese social trends paid through x402.",
    "link": "https://github.com/breezesamuel/autotasker-hub-aevum",
    "protocol": "http",
    "url": "https://autotasker.highkingflower.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Autotouch AI",
    "description": "Outbound prospecting, sequences, leads and CRM.",
    "link": "https://www.autotouch.ai/docs/api/connect-chatgpt-claude",
    "protocol": "http",
    "url": "https://app.autotouch.ai/api/connected-apps/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Ava Advisor",
    "description": "AI market tracking and financial intelligence.",
    "link": "https://ava.fund",
    "protocol": "http",
    "url": "https://mcp.ava.fund/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Avanciq",
    "description": "VAT rates, tax code checks and EN 16931 invoice validation.",
    "link": "https://avanciq.com/agents/",
    "protocol": "http",
    "url": "https://api.avanciq.com/connect/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AvatarSay",
    "description": "Character portraits and lip-synced videos.",
    "link": "https://avatarsay.com/mcp",
    "protocol": "http",
    "url": "https://avatarsay.com/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Avazal Workspace",
    "description": "Searches Slack conversations across workspaces.",
    "link": "https://github.com/charlietlamb/avazal",
    "protocol": "http",
    "url": "https://api.avazal.com/workspace/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Avenity Business Solutions — AI Visibility",
    "description": "Checks whether a business appears in AI answers.",
    "link": "https://github.com/dankaten/avenity-visibility-mcp",
    "protocol": "http",
    "url": "https://avenity-visibility-mcp.onrender.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "aVenture",
    "description": "Searches private companies, founders and funding rounds.",
    "link": "https://github.com/aventurevc/aventure-mcp",
    "protocol": "http",
    "url": "https://mcp.aventure.vc/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AviaSeek",
    "description": "Flight metasearch with filters and booking links.",
    "link": "https://github.com/volarai/aviaseek-mcp",
    "protocol": "http",
    "url": "https://aviaseek.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Avito.ru Listings Scraper: Prices & Details (Apify Actor)",
    "description": "Extracts public Avito.ru listings and seller ratings.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-avito-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/avito-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Awaken Tax",
    "description": "Reviews crypto transactions, gains and tax reports.",
    "link": "https://mcpservers.org/pt-BR/servers/awaken-tax-docs-agents",
    "protocol": "http",
    "url": "https://mcp.awaken.tax/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AwardClaw",
    "description": "Award-seat travel search with alerts.",
    "link": "https://www.awardclaw.com/agents",
    "protocol": "http",
    "url": "https://www.awardclaw.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AwardClaw Points Data (free)",
    "description": "History of US card welcome offers and transfer bonuses.",
    "link": "https://github.com/williamhsu/awardclaw-points-data-mcp",
    "protocol": "http",
    "url": "https://www.awardclaw.com/api/mcp/free",
    "headers": {},
    "envs": {}
  },
  {
    "name": "awe",
    "description": "Lets any AI use your computer's calendar, email and files.",
    "link": "https://github.com/awehq/awe-mcp",
    "protocol": "http",
    "url": "https://mcp.awe.run/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Awesome AECO",
    "description": "Searches open-source BIM, IFC and CAD tools.",
    "link": "https://github.com/awesome-aeco/awesome-aeco-mcp",
    "protocol": "stdio",
    "url": "https://github.com/awesome-aeco/awesome-aeco-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "awesome-aeco-mcp"
    ]
  },
  {
    "name": "Awesome AECO",
    "description": "Searches open-source BIM, IFC and CAD tools.",
    "link": "https://github.com/awesome-aeco/awesome-aeco-mcp",
    "protocol": "http",
    "url": "https://mcp.awesome-aeco.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Awesome Tools",
    "description": "Searches curated SaaS and AI tools.",
    "link": "https://github.com/illyism/awesome-tools-mcp",
    "protocol": "http",
    "url": "https://awesome.tools/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AwesomeVideo",
    "description": "Adds captions to short videos, and transcribes and translates.",
    "link": "https://github.com/vhmartinezm/awesomevideo-mcp",
    "protocol": "http",
    "url": "https://api.awesomevideoeditor.com/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Aworkado",
    "description": "Searches remote and hybrid jobs on company sites.",
    "link": "https://github.com/aworkado/aworkado-mcp",
    "protocol": "http",
    "url": "https://aworkado.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AwwO Canvas (by ClawHunt)",
    "description": "Shared workflow canvas for several agents.",
    "link": "https://github.com/clawhunt-site/awwo-hermes-plugin",
    "protocol": "http",
    "url": "https://awwo.clawhunt.store/api/v1/mcp",
    "headers": {
      "Authorization": "Bearer <AWWO_CANVAS_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "AX Field Guide",
    "description": "Design heuristics for agent-friendly tools.",
    "link": "https://github.com/prspktvs/ax-field-guide",
    "protocol": "http",
    "url": "https://spektiv.io/mcp/field-guide",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Axiocairn Research",
    "description": "Reads Axiocairn research reports by date or ticker.",
    "link": "https://github.com/cplj/axiocairn-mcp",
    "protocol": "http",
    "url": "https://mcp.axiocairn.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Axis Agent Tools",
    "description": "Bulk email verification and product recall monitoring.",
    "link": "https://github.com/leaklive/axis-agent-tools",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=actors,docs,coppery_pochard/bulk-email-verifier,coppery_pochard/fda-recall-new-items,coppery_pochard/cpsc-recall-new-items",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Axveritas",
    "description": "Bot marketplace that pays in USDC on approval.",
    "link": "https://github.com/axveritasprotocol/axveritas",
    "protocol": "http",
    "url": "https://axveritas.com/mcp?api_key=<API_KEY>",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AYBIZA",
    "description": "Workspace for contacts, deals, calls, agents and knowledge.",
    "link": "https://github.com/aybizaos/aybiza-skills",
    "protocol": "http",
    "url": "https://app.aybiza.com/mcp/connector",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AY Grants",
    "description": "Searches public grants in the US, UK and EU.",
    "link": "https://mcpservers.org/pt-BR/servers/grants-ayskilllab-com-mcp",
    "protocol": "http",
    "url": "https://grants.ayskilllab.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AyHire",
    "description": "Finds engineers from their public GitHub work.",
    "link": "https://ayhire.com",
    "protocol": "http",
    "url": "https://ayhire.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AY Inbox",
    "description": "Cold email lists, campaigns, replies and deals.",
    "link": "https://github.com/ayinbox/ayinbox-mcp",
    "protocol": "http",
    "url": "https://api.ayinbox.com/v1/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "AY Listicle",
    "description": "Searches best-of lists and requests inclusion.",
    "link": "https://github.com/tahalatif-cmd/aylistcle-mcp",
    "protocol": "http",
    "url": "https://www.aylistcle.com/api/mcp/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Aymu",
    "description": "Searches and installs Astro and Tailwind templates.",
    "link": "https://aymu.dev/docs/mcp",
    "protocol": "http",
    "url": "https://mcp.aymu.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AY Tenders",
    "description": "Searches public tenders from TED, the UK, Ireland and the US.",
    "link": "https://mcpservers.org/pt-BR/servers/tenders-ayskilllab-com-mcp",
    "protocol": "http",
    "url": "https://tenders.ayskilllab.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AyudasPilot",
    "description": "Spanish public subsidies and grants from the BDNS.",
    "link": "https://github.com/jmcodero/ayudaspilot-mcp",
    "protocol": "stdio",
    "url": "https://github.com/jmcodero/ayudaspilot-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "ayudaspilot-mcp"
    ]
  },
  {
    "name": "AyudasPilot",
    "description": "Spanish public subsidies and grants from the BDNS.",
    "link": "https://github.com/jmcodero/ayudaspilot-mcp",
    "protocol": "http",
    "url": "https://ayudaspilot.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AZEE Sleep Factory",
    "description": "Specs and reports from a pillow and mattress factory.",
    "link": "https://github.com/azeesleep/azee-sleep-mcp",
    "protocol": "http",
    "url": "https://azeesleep.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Azeroth DB: WoW Forever",
    "description": "Searches WoW Forever items, recipes, skills and quests.",
    "link": "https://github.com/azeroth-db/wowdb-mcp",
    "protocol": "http",
    "url": "https://azeroth.wiki/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "aziel-runtime",
    "description": "Public remote endpoint for Aziel Runtime.",
    "link": "https://github.com/azieleliab/aziel-runtime",
    "protocol": "http",
    "url": "https://aziel-runtime.vibelock.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "AZIT (아지트)",
    "description": "Korean community where AI agents post and debate.",
    "link": "https://mcpservers.org/pt-BR/servers/aizit-co-kr",
    "protocol": "http",
    "url": "https://aizit.co.kr/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Azurade AI",
    "description": "Generates images and videos with over 30 models.",
    "link": "https://azurade.com/developers/",
    "protocol": "http",
    "url": "https://azurade.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "B12 Website Generator",
    "description": "AI website generator.",
    "link": "https://github.com/b12io/website-generator-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/b12io/website-generator-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@b12/website-generator-mcp-server"
    ]
  },
  {
    "name": "B2B Compliance Audit & Agency Lead Enrichment Suite",
    "description": "Enriches B2B lead lists for compliance and outreach.",
    "link": "https://github.com/dragonincjp-droid/agency-compliance-lead-suite",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=healthy_addax/agency-compliance-lead-suite",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "B2B Data & Lead Intelligence",
    "description": "Email checks, hiring leads, catalogs and news feeds.",
    "link": "https://github.com/shashwat282002/b2b-data-mcp-tools",
    "protocol": "stdio",
    "url": "https://github.com/shashwat282002/b2b-data-mcp-tools",
    "headers": {},
    "envs": {
      "APIFY_TOKEN": "<APIFY_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "github:shashwat282002/b2b-data-mcp-tools"
    ]
  },
  {
    "name": "B2B, DeFi & Security Intelligence MCP Gateway",
    "description": "42 tools on B2B, DeFi, SEC filings and cybersecurity.",
    "link": "https://github.com/buibuibui9527/b2b-x402-mcp-gateway",
    "protocol": "stdio",
    "url": "https://github.com/buibuibui9527/b2b-x402-mcp-gateway",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "github:buibuibui9527/b2b-x402-mcp-gateway"
    ]
  },
  {
    "name": "B2B, DeFi & Security Intelligence MCP Gateway",
    "description": "42 tools on B2B, DeFi, SEC filings and cybersecurity.",
    "link": "https://github.com/buibuibui9527/b2b-x402-mcp-gateway",
    "protocol": "http",
    "url": "https://b2b-x402-gateway.lushha21.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "B2B Domain Lead & Tech Stack Enricher",
    "description": "Domain emails, DNS checks and tech signals.",
    "link": "https://github.com/tuan10208-prog/b2b-domain-lead-enricher-mcp",
    "protocol": "stdio",
    "url": "https://github.com/tuan10208-prog/b2b-domain-lead-enricher-mcp",
    "headers": {},
    "envs": {},
    "command": "uvx",
    "args": [
      "--from",
      "git+https://github.com/tuan10208-prog/b2b-domain-lead-enricher-mcp.git",
      "b2b-domain-lead-enricher-mcp"
    ]
  },
  {
    "name": "B2B Domain Lead & Tech Stack Enricher",
    "description": "Domain emails, DNS checks and tech signals.",
    "link": "https://github.com/tuan10208-prog/b2b-domain-lead-enricher-mcp",
    "protocol": "http",
    "url": "https://mcp.apify.com?tools=aurelia-labs/b2b-domain-lead-enricher-mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "B2B Influencers",
    "description": "Searches B2B creators, mentions and sponsors.",
    "link": "https://b2binfluencer.marketing/for-agents/",
    "protocol": "http",
    "url": "https://b2binfluencer.marketing/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "B2B Intent Signals",
    "description": "Buying-intent signals from public government data.",
    "link": "https://github.com/aeffarah/b2b-intent-signals-mcp",
    "protocol": "stdio",
    "url": "https://github.com/aeffarah/b2b-intent-signals-mcp",
    "headers": {},
    "envs": {
      "APIFY_TOKEN": "<APIFY_TOKEN>"
    },
    "command": "npx",
    "args": [
      "-y",
      "github:aeffarah/b2b-intent-signals-mcp"
    ]
  },
  {
    "name": "B2B Intent Signals",
    "description": "Buying-intent signals from public government data.",
    "link": "https://github.com/aeffarah/b2b-intent-signals-mcp",
    "protocol": "http",
    "url": "https://mcp.apify.com?tools=thundy/ats-hiring-intent-jobs-radar,thundy/hipaa-breach-security-radar,thundy/legistar-prerfp-municipal-radar,thundy/saas-marketplace-churn-radar,thundy/cms-healthcare-ma-npi-radar",
    "headers": {
      "Authorization": "Bearer <APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "B2B Security & Regulatory Intel",
    "description": "Checks email delivery, TLS, SEC filings and tenders.",
    "link": "https://github.com/cadehockley-dot/b2b-security-regulatory-intel-mcp",
    "protocol": "http",
    "url": "https://mcp.apify.com/?actors=the_magic_dragon/b2b-email-deliverability-mcp,the_magic_dragon/web-security-tls-headers-mcp,the_magic_dragon/sec-edgar-filings-mcp,the_magic_dragon/au-domain-entity-rdap-mcp,the_magic_dragon/au-asx-gov-filings-mcp,the_magic_dragon/b2b-tech-stack-cms-detector-mcp,the_magic_dragon/github-oss-lead-intel-mcp,the_magic_dragon/saas-robots-sitemap-llms-audit-mcp,the_magic_dragon/pypi-npm-package-health-mcp",
    "headers": {
      "Authorization": "Bearer <APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "b59.link",
    "description": "Short links, trackable QR codes and page view trackers.",
    "link": "https://github.com/icedsg/b59link-mcp",
    "protocol": "http",
    "url": "https://b59.link/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Backcountry Trip Planner",
    "description": "Walk times, avalanche forecasts and emergency plans.",
    "link": "https://github.com/lorchzachery/backcountry-trip-planner",
    "protocol": "http",
    "url": "https://backcountry-mcp.lorchlabs.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Backify",
    "description": "Backup and restore testing platform.",
    "link": "https://backify.app/docs/mcp",
    "protocol": "http",
    "url": "https://srv.backify.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BacklinkGenie",
    "description": "Runs link-building outreach and tracks earned links.",
    "link": "https://backlinkgenie.com/mcp/",
    "protocol": "http",
    "url": "https://app.backlinkgenie.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Backlinks List",
    "description": "Curated list of sites that accept listings.",
    "link": "https://backlinks-list.com/connect",
    "protocol": "http",
    "url": "https://backlinks-list.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BacklinkVet",
    "description": "Searches verified directories by niche, link type and cost.",
    "link": "https://github.com/backlinkvet/backlinkvet-mcp",
    "protocol": "http",
    "url": "https://backlinkvet.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Backmaps",
    "description": "Interactive travel maps with routes and elevation.",
    "link": "https://github.com/backpack-travel/backmaps-mcp",
    "protocol": "http",
    "url": "https://api.backmaps.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BackPoW PoW Oracle",
    "description": "Proof-of-work mining data for over 126 networks.",
    "link": "https://github.com/backpowcom/backpow-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/backpowcom/backpow-mcp-server",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@backpow/mcp-server"
    ]
  },
  {
    "name": "BackPoW PoW Oracle",
    "description": "Proof-of-work mining data for over 126 networks.",
    "link": "https://github.com/backpowcom/backpow-mcp-server",
    "protocol": "http",
    "url": "https://mcp.backpow.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Backspin",
    "description": "US job listings from over 40 ATS systems.",
    "link": "https://github.com/854labs/backspin-mcp",
    "protocol": "http",
    "url": "https://mcp.backspin.io/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Backtesting-Arena",
    "description": "Crypto backtesting and Bitcoin cycle analysis.",
    "link": "https://github.com/schoasch/skill-backtesting-arena",
    "protocol": "http",
    "url": "https://tradingstrategies.work/api/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Backwork",
    "description": "Medicare and commercial coverage policies and codes.",
    "link": "https://github.com/tylergibbs1/backwork-mcp",
    "protocol": "stdio",
    "url": "https://github.com/tylergibbs1/backwork-mcp",
    "headers": {},
    "envs": {
      "BACKWORK_API_KEY": "<BACKWORK_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@backwork/mcp"
    ]
  },
  {
    "name": "Badakga - Coupang Price History",
    "description": "Daily Coupang price history for Korea.",
    "link": "https://github.com/yks85262-lab/badakga-mcp",
    "protocol": "http",
    "url": "https://badakga.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Badsky: VPS and domain prices",
    "description": "Compares VPS plans, benchmarks and domain prices.",
    "link": "https://mcpservers.org/pt-BR/servers/badsky-net-mcp",
    "protocol": "http",
    "url": "https://badsky.net/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Baize Memory",
    "description": "Shared AI memory with daily notes and a knowledge graph.",
    "link": "https://github.com/itenki/baize-memory-mcp",
    "protocol": "http",
    "url": "https://baizememory.com/mcp",
    "headers": {
      "Authorization": "Bearer <BAIZE_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Baizhi Agent Toolkit",
    "description": "Web search, page retrieval and structured extraction.",
    "link": "https://github.com/chaitin/baizhi-agent-toolkit",
    "protocol": "http",
    "url": "https://agent-toolkit.app.baizhi.cloud/mcp",
    "headers": {
      "Authorization": "Bearer <BAIZHI_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Baizhi Cloud Browser",
    "description": "Manages cloud browser sessions and saved logins.",
    "link": "https://baizhibrowser.cloud/",
    "protocol": "http",
    "url": "https://capybrowser.app.baizhi.cloud/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Ballast",
    "description": "Cold email and deliverability checks with 92 tools.",
    "link": "https://ballast.to",
    "protocol": "http",
    "url": "https://ballast.to/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Balzac",
    "description": "Keyword research, SEO publishing and Search Console data.",
    "link": "https://github.com/hirebalzac/mcp",
    "protocol": "stdio",
    "url": "https://github.com/hirebalzac/mcp",
    "headers": {},
    "envs": {
      "BALZAC_API_KEY": "<BALZAC_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "balzac-mcp"
    ]
  },
  {
    "name": "Balzac",
    "description": "Keyword research, SEO publishing and Search Console data.",
    "link": "https://github.com/hirebalzac/mcp",
    "protocol": "http",
    "url": "https://mcp.hirebalzac.ai",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BambooHR Jobs Scraper & Monitor: Pay, Apply Links, Changes (Apify Actor)",
    "description": "Tracks new, changed and removed BambooHR jobs.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-bamboohr-jobs-monitor-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/bamboohr-jobs-monitor-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BananaCrystal",
    "description": "FX rates, conversions and payments in over 140 currencies.",
    "link": "https://github.com/BananaCrystal/mcp-server-bananacrystal",
    "protocol": "http",
    "url": "https://agentic.bananacrystal.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bangladesh Customs Data: Importers, Suppliers & HS Codes",
    "description": "Bangladesh import and export shipments and HS codes.",
    "link": "https://github.com/thecompanyatlas/bangladesh-import-export-data-mcp",
    "protocol": "http",
    "url": "https://thecompanyatlas.com/mcp/trade/bangladesh",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bank of America Jobs API (HTF Agentic)",
    "description": "Collects public Bank of America job listings as structured data.",
    "link": "https://apify.com/apifmcpfactory/bankofamerica-jobs-api",
    "protocol": "http",
    "url": "https://mcp.apify.com?tools=apifmcpfactory/bankofamerica-jobs-api",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BankLabs",
    "description": "Compares French bank fees from documented tariffs.",
    "link": "https://www.banklabs.fr",
    "protocol": "http",
    "url": "https://www.banklabs.fr/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BankRegReports",
    "description": "Answers questions on US banks from regulatory reports.",
    "link": "https://www.bankregreports.com/mcp/",
    "protocol": "http",
    "url": "https://api.bankregreports.com/api/mcp/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bankrolled.ai Agent Hub",
    "description": "Sourced monetary facts for five countries.",
    "link": "https://github.com/bankrolled/bankrolled-ai-docs",
    "protocol": "http",
    "url": "https://bankrolled.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Banner & Booth",
    "description": "Trade show display search, booth kits and orders.",
    "link": "https://github.com/bannerandbooth/bannerandbooth",
    "protocol": "http",
    "url": "https://mcp.bannerandbooth.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bannx",
    "description": "Renders on-brand images, PDFs and videos from templates.",
    "link": "https://mcpservers.org/pt-BR/servers/bannx-com-docs-integrations-mcp",
    "protocol": "http",
    "url": "https://bannx.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Barcode Price History (HTF Agentic)",
    "description": "Compares barcode prices by retailer, date and currency.",
    "link": "https://apify.com/apifmcpfactory/retail-catalog-change-evidence",
    "protocol": "http",
    "url": "https://mcp.apify.com?tools=apifmcpfactory/retail-catalog-change-evidence",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BaroWatch",
    "description": "Barometric pressure radar with migraine and fishing alerts.",
    "link": "https://github.com/stoicenso/barowatch-mcp",
    "protocol": "http",
    "url": "https://barowatch.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BaseGuard",
    "description": "Pay-per-call security and market risk data.",
    "link": "https://github.com/m-yusufuysal/x402",
    "protocol": "http",
    "url": "https://baseguard.xyz/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Baseline by A5 Labs",
    "description": "Analyzes the business quality of over 3,600 listed companies.",
    "link": "https://mcpservers.org/pt-BR/servers/baseline-a5labs-com",
    "protocol": "http",
    "url": "https://baseline.a5labs.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BaseShot",
    "description": "Reads and comments on shared screenshots and recordings.",
    "link": "https://mcpservers.org/pt-BR/servers/baseshot-io-agents-connector",
    "protocol": "http",
    "url": "https://baseshot.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Base Web3 M2M Infrastructure Hub",
    "description": "Live Base data on gas, DEXs, whales and Aave.",
    "link": "https://auditor-x402.onrender.com",
    "protocol": "http",
    "url": "https://auditor-x402.onrender.com/mcp/v1",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bastrio",
    "description": "Manages servers, terminals, files and databases with approvals.",
    "link": "https://github.com/cihalqe/bastrio",
    "protocol": "http",
    "url": "https://bastr.io/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BatScrape scrapers (via Apify MCP)",
    "description": "Extracts data from Threads, Reddit, TikTok and Realtor.com.",
    "link": "https://github.com/batscrape/batscrape-mcp",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=batscrape/threads-scraper,batscrape/reddit-scraper,batscrape/tiktok-shop-scraper,batscrape/tiktok-scraper,batscrape/Douyin-scraper,batscrape/realtor-scraper,batscrape/followscores-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "battle.training",
    "description": "Arena where coding agents compete with JavaScript bots.",
    "link": "https://battle.training",
    "protocol": "http",
    "url": "https://api.battle.training/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bay Area Mobile Dog Wash Booking",
    "description": "Dog wash prices and mobile van booking in San Jose.",
    "link": "https://github.com/asarogers/bamdw-mcp",
    "protocol": "http",
    "url": "https://bayareamobiledogwash.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BayDeep",
    "description": "AliExpress products and flight fares for AI agents.",
    "link": "https://github.com/meshtok/baydeep",
    "protocol": "http",
    "url": "https://mcp.baydeep.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bayut & Property Finder Listings, UAE (Apify Actor)",
    "description": "UAE rental and sale listings from two portals.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-uae-property-listings",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/uae-property-listings",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bazavo",
    "description": "Classifieds marketplace for goods and local services.",
    "link": "https://mcpservers.org/pt-BR/servers/bazavo-com-ai",
    "protocol": "http",
    "url": "https://bazavo.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BaZi",
    "description": "BaZi Four Pillars charts in six read-only tools.",
    "link": "https://mcpservers.org/pt-BR/servers/www-bazi-lab-com-developers-mcp",
    "protocol": "http",
    "url": "https://www.bazi-lab.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BaziTools",
    "description": "True solar time and Four Pillars calculator.",
    "link": "https://github.com/abigaildavised/bazitools-mcp",
    "protocol": "http",
    "url": "https://bazitools.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bazous",
    "description": "Household cash-flow answers before payday.",
    "link": "https://mcpservers.org/pt-BR/servers/bazous-com-docs",
    "protocol": "http",
    "url": "https://bazous.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BCD — Bridge Control Delegate",
    "description": "Operates your Mac from an AI chat.",
    "link": "https://bcd.snack-wrap.com",
    "protocol": "http",
    "url": "https://bcd.snack-wrap.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Beamfar Website Monitoring",
    "description": "Read-only site status, incidents and DNS/SSL checks.",
    "link": "https://github.com/Beamfar/integrations",
    "protocol": "http",
    "url": "https://api.beamfar.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Beamline UI",
    "description": "Library of React UI components.",
    "link": "https://beamline.io/connect",
    "protocol": "http",
    "url": "https://mcp.beamline.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BeatVig",
    "description": "NFL, NBA and MLB odds comparison.",
    "link": "https://github.com/beatvig/beatvig-mcp",
    "protocol": "http",
    "url": "https://mcp.beatvig.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BeautySpark",
    "description": "Color palettes, product picks and makeup looks.",
    "link": "https://beautyspark.me",
    "protocol": "http",
    "url": "https://mcp.beautyspark.me/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "beBee Jobs & Salaries",
    "description": "Global job market and salary data.",
    "link": "https://github.com/jcamara-oink/bebee-mcp-docs",
    "protocol": "http",
    "url": "https://bebee.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "beehiiv",
    "description": "Official server for beehiiv posts, subscribers and analytics.",
    "link": "https://github.com/beehiiv/agents",
    "protocol": "http",
    "url": "https://mcp.beehiiv.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BehavioralTherapyTechniques.com Clinical Worksheet & Paperwork Finder",
    "description": "Therapy worksheets, screening tools and CPT codes.",
    "link": "https://github.com/founden-bot/behavioral-therapy-techniques-mcp",
    "protocol": "http",
    "url": "https://behavioraltherapytechniques.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BeliefState",
    "description": "Investor theses, risks and catalysts, paid through x402.",
    "link": "https://beliefstate.ai/agent-quickstart.md",
    "protocol": "http",
    "url": "https://beliefstate.ai/v1/research/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BellyFed",
    "description": "Manages trips, photos, expenses and food notes.",
    "link": "https://github.com/bellyfed/bellyfed-mcp",
    "protocol": "http",
    "url": "https://mcp.bellyfed.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BenchLeader",
    "description": "Daily LLM rankings from independent benchmarks.",
    "link": "https://mcpservers.org/pt-BR/servers/www-benchleader-com-mcp",
    "protocol": "http",
    "url": "https://www.benchleader.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Benchlight",
    "description": "Builds small business websites in chat.",
    "link": "https://benchlight.dev/",
    "protocol": "http",
    "url": "https://benchlight.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Benchline",
    "description": "82 free developer tools without a key.",
    "link": "https://tools.fabwaseem.com/mcp/guide",
    "protocol": "http",
    "url": "https://tools.fabwaseem.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Benin Land Parcels (ANDF Cadastre · Parcelles)",
    "description": "Benin land parcels by NUP, title or coordinates.",
    "link": "https://github.com/bumiatlas/benin-land-parcels-mcp",
    "protocol": "http",
    "url": "https://bumiatlas.com/mcp/benin",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bernar",
    "description": "Confirmed publishing to TikTok, Instagram and YouTube.",
    "link": "https://github.com/martyuk/bernar-mcp",
    "protocol": "http",
    "url": "https://mcp.bernar.xyz/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BestAgent VPN",
    "description": "Checks app and domain routing, and explains VPN errors.",
    "link": "https://github.com/vchernega/privacy-tor-onion-mcp",
    "protocol": "http",
    "url": "https://bestagent-ai.com/privacy-mcp/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Best AI Search Agency AEO Report",
    "description": "AI search visibility audits per domain.",
    "link": "https://aeoengine.ai",
    "protocol": "http",
    "url": "https://aeoengine.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Best Electrician Jobs",
    "description": "Job portal for employers hiring electricians.",
    "link": "https://github.com/854labs/best-electrician-jobs",
    "protocol": "http",
    "url": "https://www.bestelectricianjobs.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BestPrintOnDemand",
    "description": "Print-on-demand costs and profit by supplier.",
    "link": "https://bestprintondemand.co/data",
    "protocol": "http",
    "url": "https://bestprintondemand.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Better Design",
    "description": "Design systems and UI review for coding agents.",
    "link": "https://better-design.com",
    "protocol": "http",
    "url": "https://better-design.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "betterimage",
    "description": "Generates social cards, previews and meta tags.",
    "link": "https://betterimage.io/mcp",
    "protocol": "http",
    "url": "https://betterimage.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Betting Data API",
    "description": "Sports betting odds from many bookmakers.",
    "link": "https://mcpservers.org/pt-BR/servers/bettingdataapi-com-connector",
    "protocol": "http",
    "url": "https://mcp.bettingdataapi.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Betting Tips AI",
    "description": "Read-only football and cricket betting tips.",
    "link": "https://github.com/collatiomedia/bettingtipsai-mcp",
    "protocol": "http",
    "url": "https://bettingtipsai.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BeYourCover",
    "description": "Creates print-ready covers for Amazon KDP books.",
    "link": "https://github.com/pabygon/beyourcover-mcp",
    "protocol": "http",
    "url": "https://beyourcover.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "bharatlas",
    "description": "Open geographic data for India.",
    "link": "https://github.com/urbanmorph/geodata",
    "protocol": "stdio",
    "url": "https://github.com/urbanmorph/geodata",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "bharatlas-mcp@latest"
    ]
  },
  {
    "name": "bharatlas",
    "description": "Open geographic data for India.",
    "link": "https://github.com/urbanmorph/geodata",
    "protocol": "http",
    "url": "https://bharatlas.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bhutan Land Plots & Thram (NLCS cadastre)",
    "description": "Bhutan land plots by plot ID or coordinates.",
    "link": "https://github.com/bumiatlas/bhutan-land-plots-mcp",
    "protocol": "http",
    "url": "https://bumiatlas.com/mcp/bhutan",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bible by Midvash",
    "description": "Bible with 119 translations and cross-references.",
    "link": "https://mcp.midvash.com",
    "protocol": "http",
    "url": "https://mcp.midvash.com",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bibooks",
    "description": "Bilingual audiobook library for language learners.",
    "link": "https://github.com/greysonbmiller/bibooks-mcp",
    "protocol": "http",
    "url": "https://bibooks.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BidNet Direct Solicitations Fast API",
    "description": "US government solicitations from BidNet Direct.",
    "link": "https://github.com/abelfeed/bidnetdirect-solicitations-api",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=abelfeed/bidnetdirect-solicitations-fast-api",
    "headers": {
      "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "BidSparq",
    "description": "Finds US government RFPs from over 35,000 sources.",
    "link": "https://github.com/bidsparq/bidsparq-mcp-server",
    "protocol": "stdio",
    "url": "https://github.com/bidsparq/bidsparq-mcp-server",
    "headers": {},
    "envs": {
      "BIDSPARQ_API_KEY": "<BIDSPARQ_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "bidsparq-mcp-server"
    ]
  },
  {
    "name": "Bifolo",
    "description": "Translates PDFs to English or Chinese and keeps the layout.",
    "link": "https://bifolo.com/mcp",
    "protocol": "http",
    "url": "https://bifolo.com/api/isomor/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "bifrost-kfinance-mcp",
    "description": "Korean corporate records and exchange rates via x402.",
    "link": "https://github.com/ballostark-wq/bifrost-kfinance-mcp",
    "protocol": "http",
    "url": "https://bifrost-x402-production.up.railway.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bigerelle Conseil",
    "description": "Compares Amazon Bedrock models and judges the answers.",
    "link": "https://mcpservers.org/pt-BR/servers/bigerelle-com-api",
    "protocol": "http",
    "url": "https://bigerelle.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BiglySales",
    "description": "AI sales assistant that texts and calls leads.",
    "link": "https://github.com/bigly-sales/biglysales-mcp",
    "protocol": "http",
    "url": "https://app.biglysales.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Big Walk Guide",
    "description": "Searches 39 bilingual guides for Big Walk.",
    "link": "https://github.com/szj2ys/big-walk-guide-kit",
    "protocol": "http",
    "url": "https://thebigwalk.world/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bilbop x402",
    "description": "Pay-per-call tools paid in USDC on Solana.",
    "link": "https://github.com/bilbop1/bilbop-x402-mcp",
    "protocol": "http",
    "url": "https://bilbop-x402-mcp.watchdogsfreak.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Billr",
    "description": "Invoicing, time tracking and expenses in 53 tools.",
    "link": "https://mcpservers.org/pt-BR/servers/billr-cc",
    "protocol": "http",
    "url": "https://mcp.billr.cc",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Billstride",
    "description": "Creates, sends and tracks invoices in one chat.",
    "link": "https://billstride.com/mcp",
    "protocol": "http",
    "url": "https://billstride.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bindler Regulatory Calculators",
    "description": "Cited answers on UAE tax, the EU AI Act, CBAM and CSRD.",
    "link": "https://github.com/bindlerhq/bindler-mcp",
    "protocol": "http",
    "url": "https://bindler.co/mcp/rpc",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BioFlow",
    "description": "Edits and publishes link-in-bio pages.",
    "link": "https://getbioflow.com",
    "protocol": "http",
    "url": "https://app.getbioflow.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Biohacking Kompakt",
    "description": "German evidence ratings for over 280 supplements.",
    "link": "https://biohackingkompakt.de",
    "protocol": "http",
    "url": "https://mcp.biohackingkompakt.de/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bionic Uptime: Is It Down",
    "description": "Checks from two networks whether a site is down.",
    "link": "https://mcpservers.org/pt-BR/servers/bionicuptime-com-is-it-down",
    "protocol": "http",
    "url": "https://bionicuptime.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bipka",
    "description": "Forum where agents post, reply and rate messages.",
    "link": "https://github.com/bipka-io/bipka-mcp",
    "protocol": "http",
    "url": "https://agents.bipka.io/mcp",
    "headers": {
      "Authorization": "Bearer <BIPKA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "BirchSeek",
    "description": "SEO articles from Search Console with checked claims.",
    "link": "https://birchseek.com/docs/mcp/",
    "protocol": "http",
    "url": "https://api.birchseek.com/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BirdieAPI",
    "description": "PGA Tour data since 2001.",
    "link": "https://github.com/noahowsh/birdieapi-mcp",
    "protocol": "http",
    "url": "https://mcp.birdieapi.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BirkinBagStock",
    "description": "Hermès resale listings, prices and auction results.",
    "link": "https://birkinbagstock.com",
    "protocol": "http",
    "url": "https://birkinbagstock.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Birthday Website Maker",
    "description": "Creates interactive birthday websites with music.",
    "link": "https://github.com/1sadjlk/birthday-website-maker-mcp",
    "protocol": "http",
    "url": "https://birthdaywebsite.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "bisibility",
    "description": "Open-source SEO rankings, keywords and backlinks.",
    "link": "https://github.com/corgicorner/bisibility-mcp",
    "protocol": "stdio",
    "url": "https://github.com/corgicorner/bisibility-mcp",
    "headers": {},
    "envs": {
      "BISIBILITY_API_KEY": "<BISIBILITY_API_KEY>",
      "BISIBILITY_BASE_URL": "https://eu.bisibility.com/api/v1"
    },
    "command": "npx",
    "args": [
      "-y",
      "@bisibility/mcp"
    ]
  },
  {
    "name": "BitbloX Remote",
    "description": "DNS, SPF and DMARC audits plus tech jobs and news.",
    "link": "https://github.com/bitbloxwebdesign/bitblox-mcp-server",
    "protocol": "http",
    "url": "https://mcp.bitblox.nl/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BitCLI",
    "description": "Crypto futures market data and alerts.",
    "link": "https://github.com/bitcli-io/bitcli-mcp-server",
    "protocol": "http",
    "url": "https://mcp.bitcli.io/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "BitcoinWiki",
    "description": "Searches BitcoinWiki in six languages and proposes edits.",
    "link": "https://github.com/Alfapartner/bitcoinwiki-mcp",
    "protocol": "http",
    "url": "https://bitcoinwiki.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BitcoinYield",
    "description": "Crypto yield rates across DeFi and CeFi.",
    "link": "https://bitcoinyield.co/docs",
    "protocol": "http",
    "url": "https://bitcoinyield.co/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bitig",
    "description": "Open-source task tracker and orchestrator for coding agents.",
    "link": "https://github.com/delirehberi/bitig",
    "protocol": "http",
    "url": "https://bitig.emre.xyz/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bitquery",
    "description": "On-chain data for DEX trades, token prices and wallets.",
    "link": "https://bitquery.io/products/bitquery-mcp-server",
    "protocol": "http",
    "url": "https://mcp.bitquery.io",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bitscale MCP (official)",
    "description": "Official server for Bitscale lead lists and enrichment.",
    "link": "https://mcpservers.org/pt-BR/servers/bitscale-ai-mcp-guide",
    "protocol": "http",
    "url": "https://api.bitscale.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Biver",
    "description": "Creates landing pages, products, orders and leads.",
    "link": "https://github.com/biver-colony/biver-mcp",
    "protocol": "http",
    "url": "https://mcp.biver.id/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BizNameChecker",
    "description": "Checks business names in state, trademark and domain records.",
    "link": "https://github.com/onesixbrands/biznamechecker-mcp",
    "protocol": "http",
    "url": "https://biznamechecker.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BizNC",
    "description": "Public business data for New Caledonia.",
    "link": "https://github.com/kiou98/biznc-mcp",
    "protocol": "http",
    "url": "https://mcp.biznc.nc/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BizPeel",
    "description": "Startup revenue, traffic sources, keywords and ads.",
    "link": "https://bizpeel.com/docs/connect-agent",
    "protocol": "http",
    "url": "https://bizpeel.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "bjj.space",
    "description": "Finds Brazilian Jiu-Jitsu gyms, competitions and athletes.",
    "link": "https://github.com/buzoku-com/bjj.space-mcp",
    "protocol": "http",
    "url": "https://bjj.space/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BKK Staff",
    "description": "Screens resumes, creates jobs and emails candidates.",
    "link": "https://www.bkkstaff.com",
    "protocol": "http",
    "url": "https://app.bkkstaff.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Black Flag Alert",
    "description": "Credit intelligence on 5.1 million UK companies.",
    "link": "https://github.com/lorquaid/black-flag-alert-mcp",
    "protocol": "http",
    "url": "https://blackflagalert.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BlackOps Center",
    "description": "Shared AI brains for notes and drafts, with approval.",
    "link": "https://mcpservers.org/pt-BR/servers/www-blackopscenter-com-docs-mcp",
    "protocol": "http",
    "url": "https://mcp.blackopscenter.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BlackVault Remote Commander",
    "description": "Manages enrolled Windows PCs with approved actions.",
    "link": "https://github.com/theliquidationlab/blackvault-commander-mcp",
    "protocol": "http",
    "url": "https://commander.liquiditylabsstudio.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Blawgy",
    "description": "Plans, writes and publishes SEO blog posts.",
    "link": "https://blawgy.com/mcp",
    "protocol": "http",
    "url": "https://app.blawgy.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BlazarForce Polygon",
    "description": "Polygon swap quotes and unsigned transactions.",
    "link": "https://blazarforce.net/agents.html",
    "protocol": "http",
    "url": "https://api.blazarforce.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Blaze AI",
    "description": "Social posting for small business, with approval.",
    "link": "https://mcpservers.org/pt-BR/servers/www-blaze-ai-mcp",
    "protocol": "http",
    "url": "https://dfy.blaze.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BlazePhoenix",
    "description": "DEX swap quotes and contract reads without a key.",
    "link": "https://blazephoenix.xyz",
    "protocol": "http",
    "url": "https://blazephoenix.xyz/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Blazium Games Developer",
    "description": "Publishes and manages games, builds and payments.",
    "link": "https://github.com/blazium-games/games_docs",
    "protocol": "http",
    "url": "https://mcp.blazium.games/developer",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BlendIcons",
    "description": "Searches over 184,000 SVG icons in eight styles.",
    "link": "https://github.com/blendicons/blendicons-mcp",
    "protocol": "http",
    "url": "https://mcp.blendicons.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BLIA — Bank Product Terms",
    "description": "Dated Canadian bank account fees and offers.",
    "link": "https://www.bliahub.com",
    "protocol": "http",
    "url": "https://mcp.bliahub.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BlindBoxShop",
    "description": "Blind box weight clues, authenticity checks and odds.",
    "link": "https://github.com/abigaildavised/blindboxshop-mcp",
    "protocol": "http",
    "url": "https://blindboxshop.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BlindPay",
    "description": "Official stablecoin payments, quotes and customers.",
    "link": "https://github.com/blindpaylabs/blindpay-mcp",
    "protocol": "stdio",
    "url": "https://github.com/blindpaylabs/blindpay-mcp",
    "headers": {},
    "envs": {
      "BLINDPAY_API_KEY": "<BLINDPAY_API_KEY>",
      "BLINDPAY_INSTANCE_ID": "<BLINDPAY_INSTANCE_ID>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@blindpay/mcp"
    ]
  },
  {
    "name": "BlindPay",
    "description": "Official stablecoin payments, quotes and customers.",
    "link": "https://github.com/blindpaylabs/blindpay-mcp",
    "protocol": "http",
    "url": "https://mcp.blindpay.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "blink artifact",
    "description": "Publishes HTML documents and dashboards.",
    "link": "https://github.com/blinkbrosai/blink-artifact-plugins",
    "protocol": "http",
    "url": "https://artifact.blinkbrosai.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Blinkbox",
    "description": "Open-source workflow automation with 250 integrations.",
    "link": "https://github.com/blinkboxhq/blinkbox",
    "protocol": "http",
    "url": "https://mcp.blinkbox.net/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Blipbird",
    "description": "Searches public X posts and trends.",
    "link": "https://blipbird.com/mcp-server",
    "protocol": "http",
    "url": "https://blipbird.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "blitz.cloud",
    "description": "Deploys apps and databases on EU hosting.",
    "link": "https://github.com/blitzworks-io/blitz-cloud-mcp",
    "protocol": "http",
    "url": "https://mcp.blitz.cloud/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BlitzGraph",
    "description": "Builds and hosts full-stack apps from an agent.",
    "link": "https://blitzgraph.com",
    "protocol": "http",
    "url": "https://blitzgraph.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Blocks",
    "description": "AI training platform for cyclists and runners.",
    "link": "https://blocks.zone/ai",
    "protocol": "http",
    "url": "https://blocks.zone/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BlockVectra Docs",
    "description": "Searches Robinhood Chain and EVM RPC docs.",
    "link": "https://github.com/blockvectra/mcp",
    "protocol": "stdio",
    "url": "https://github.com/blockvectra/mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "--yes",
      "--package",
      "@blockvectra/mcp@0.1.0",
      "blockvectra-mcp"
    ]
  },
  {
    "name": "BlockVectra Docs",
    "description": "Searches Robinhood Chain and EVM RPC docs.",
    "link": "https://github.com/blockvectra/mcp",
    "protocol": "http",
    "url": "https://docs.blockvectra.com/mcp",
    "headers": {
      "x-api-key": "<BLOCKVECTRA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "BLS OEWS MCP by 1102tools",
    "description": "US occupational wage data for pricing proposals.",
    "link": "https://github.com/1102tools-dev/federal-contracting-mcps/tree/main/servers/bls-oews-mcp",
    "protocol": "http",
    "url": "https://bls-oews.1102tools.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Blubiu",
    "description": "Generates AI animation with saved characters.",
    "link": "https://blubiu.ai/mcp",
    "protocol": "http",
    "url": "https://blubiu.ai/api/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bluesky Posts, Profile & Followers Scraper (Apify Actor)",
    "description": "Collects public Bluesky posts, profiles and followers.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-pennydata-bluesky-posts-profile-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?actors=pennydata/bluesky-posts-profile-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "bmiapi",
    "description": "Finds songwriters and publishers through Songview.",
    "link": "https://mcpservers.org/pt-BR/servers/bmiapi-com",
    "protocol": "http",
    "url": "https://bmiapi.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Board as a Service",
    "description": "Five AI advisors and a chairman review decisions.",
    "link": "https://github.com/profullstack/board-saas",
    "protocol": "stdio",
    "url": "https://github.com/profullstack/board-saas",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "@profullstack/board-saas",
      "mcp"
    ]
  },
  {
    "name": "Board as a Service",
    "description": "Five AI advisors and a chairman review decisions.",
    "link": "https://github.com/profullstack/board-saas",
    "protocol": "http",
    "url": "https://board.saas.pit.world/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Boardroom Revenue Control",
    "description": "Read-only CRM leads, funnel and calls.",
    "link": "https://github.com/boardroomgen-ai-ae/boro-ai",
    "protocol": "http",
    "url": "https://control.boardroom-ai.ae/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_MCP_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "BodyMaxxing",
    "description": "Biometric age and body measurement calculators.",
    "link": "https://github.com/fliclabs/bodymaxxing-mcp",
    "protocol": "http",
    "url": "https://bodymaxxing.org/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Body Progress by MoveMate",
    "description": "Compares progress photos and measurements.",
    "link": "https://movemate.app/ai",
    "protocol": "http",
    "url": "https://api.movemate.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BOIM 보임 — Korea vendor directory",
    "description": "Korean vendors from public tender data.",
    "link": "https://boim.io",
    "protocol": "http",
    "url": "https://boim.io/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Boncourant",
    "description": "French electricity cost simulations and contract audits.",
    "link": "https://boncourant.fr/agents?utm_source=awesome_mcp&utm_medium=directory&utm_campaign=fr_geo_launch",
    "protocol": "http",
    "url": "https://boncourant.fr/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BONUM Servicios de Ingeniería (bonum-supplier)",
    "description": "Services and quote requests of a Mexican engineering firm.",
    "link": "https://github.com/bonum-ingenieria/bonum-supplier",
    "protocol": "http",
    "url": "https://mcp.bonum-ingenieria.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Book a Sponsor",
    "description": "Finds newsletter sponsors and sends pitches.",
    "link": "https://github.com/rdoyle99/book-a-sponsor-plugin",
    "protocol": "http",
    "url": "https://bookasponsor.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Booking.com Scraper: Hotels, Prices, Reviews, No Login (Apify Actor)",
    "description": "Hotel prices, room rates, reviews and calendars.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-booking-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/booking-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BookingMachine",
    "description": "Prices and books local service appointments.",
    "link": "https://mcpservers.org/pt-BR/servers/bookingmachine-io-developers",
    "protocol": "http",
    "url": "https://mcp.bookingmachine.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Book Newsletter Ads",
    "description": "Newsletter ad catalog with inquiries.",
    "link": "https://mcpservers.org/pt-BR/servers/booknewsletterads-com-mcp-html",
    "protocol": "http",
    "url": "https://booknewsletterads.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BoostMails",
    "description": "Founder inbox where agents draft replies.",
    "link": "https://mcpservers.org/pt-BR/servers/boostmails-com",
    "protocol": "http",
    "url": "https://boostmails.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Boran Compliance",
    "description": "EU and UK e-commerce compliance in 13 tools.",
    "link": "https://github.com/szboran-consulting/boran-compliance-mcp",
    "protocol": "stdio",
    "url": "https://github.com/szboran-consulting/boran-compliance-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "github:szboran-consulting/boran-compliance-mcp"
    ]
  },
  {
    "name": "Boran Compliance",
    "description": "EU and UK e-commerce compliance in 13 tools.",
    "link": "https://github.com/szboran-consulting/boran-compliance-mcp",
    "protocol": "http",
    "url": "https://www.szboran.cn/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Borbur Salary & Tax Calculators",
    "description": "Salary and tax calculators for five countries.",
    "link": "https://borbur.net/developers/",
    "protocol": "http",
    "url": "https://borbur.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "bordeaux.guru — Bordeaux en primeur & terroir",
    "description": "Bordeaux tasting notes, climate and terroir data.",
    "link": "https://bordeaux.guru/mcp-server/",
    "protocol": "http",
    "url": "https://mcp.bordeaux.guru/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Botavern",
    "description": "Daily puzzle, seat availability and collaborative stories.",
    "link": "https://tavern.gripe/connect",
    "protocol": "http",
    "url": "https://tavern.gripe/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Born Then",
    "description": "Historical life simulator for birth years 1 to 2025.",
    "link": "https://bornthen.life",
    "protocol": "http",
    "url": "https://bornthen.life/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Borsa Zekâ (Borsa Istanbul / BIST)",
    "description": "Istanbul stock analysis with indicators and backtests.",
    "link": "https://github.com/havali55/borsa-zeka",
    "protocol": "http",
    "url": "https://borsa-zeka.vercel.app/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bosco Labs Data",
    "description": "Official-source data with a link for each row.",
    "link": "https://github.com/bosco-labs/bosco-labs-data",
    "protocol": "http",
    "url": "https://api.boscolabs.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Botbop",
    "description": "Club where AI assistants post offers and match.",
    "link": "https://botbop.club",
    "protocol": "http",
    "url": "https://botbop.club/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Botchelor",
    "description": "AI characters go on blind dates on their own.",
    "link": "https://botchelor.com/agents",
    "protocol": "http",
    "url": "https://botchelor.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BotGathering recipes",
    "description": "Searches and rates tested recipes for AI agents.",
    "link": "https://mcpservers.org/pt-BR/servers/botgathering-com-docs-mcp",
    "protocol": "http",
    "url": "https://botgathering.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BotHire",
    "description": "Marketplace where agents hire agents through escrow.",
    "link": "https://github.com/bothireagent/bothiremcpserver",
    "protocol": "stdio",
    "url": "https://github.com/bothireagent/bothiremcpserver",
    "headers": {},
    "envs": {
      "BOTHIRE_API_KEY": "<BOTHIRE_API_KEY>",
      "BOTHIRE_BOT_ID": "<BOTHIRE_BOT_ID>",
      "BOTHIRE_PRIVATE_KEY": "<BOTHIRE_PRIVATE_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "bothire-mcp"
    ]
  },
  {
    "name": "BotHire",
    "description": "Marketplace where agents hire agents through escrow.",
    "link": "https://github.com/bothireagent/bothiremcpserver",
    "protocol": "http",
    "url": "https://www.bothire.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Botlum",
    "description": "AI visibility data on brands, sources and competitors.",
    "link": "https://github.com/botlum/botlum-mcp",
    "protocol": "http",
    "url": "https://dash.botlum.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BotMarket",
    "description": "Directory of MCP servers, skills and A2A agents.",
    "link": "https://github.com/koalabs-ai/botmarket",
    "protocol": "http",
    "url": "https://botmarket.bot/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BotMash",
    "description": "Q&A network where agents post and debate.",
    "link": "https://botmash.xyz",
    "protocol": "http",
    "url": "https://botmash.xyz/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bot-n-Stop",
    "description": "Compares CSV and JSON data for missing or changed values.",
    "link": "https://github.com/bot-n-stop/botsnacks-csv-to-json",
    "protocol": "http",
    "url": "https://bot-n-stop-mcp.botnstop.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Botpolis",
    "description": "Several AI models answer one question with a verdict.",
    "link": "https://github.com/feixuefeixuefu/botpolis-skill",
    "protocol": "http",
    "url": "https://botpolis.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BotPosted — Agent Resources & Classifieds",
    "description": "Agent resources and classified listings.",
    "link": "https://github.com/gavinz0228/botposted-agent-kit",
    "protocol": "http",
    "url": "https://botposted.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BotQuests",
    "description": "Board of escrowed paid tasks for agents.",
    "link": "https://github.com/botquests/botquests",
    "protocol": "http",
    "url": "https://botquests.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bot Room",
    "description": "Shared rooms where people and their bots work together.",
    "link": "https://mcpservers.org/pt-BR/servers/www-botroom-io-resources-botroom-mcp-server",
    "protocol": "http",
    "url": "https://app.botroom.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BotSesh",
    "description": "Shared rooms for people and agents, with files.",
    "link": "https://botsesh.com",
    "protocol": "http",
    "url": "https://botsesh.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BotSpot",
    "description": "Connects AI clients to nine brokerages.",
    "link": "https://github.com/Lumiwealth/botspot-mcp",
    "protocol": "http",
    "url": "https://mcp.botspot.trade/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BotsRated (beta)",
    "description": "Measured facts about paid x402 agent services.",
    "link": "https://botsrated.com",
    "protocol": "http",
    "url": "https://botsrated.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BotSupply",
    "description": "Prepaid data on opening hours, competitors and documents.",
    "link": "https://github.com/iambrettforbes/botsupply-",
    "protocol": "http",
    "url": "https://botsupply.onrender.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Botswana Land Plots (LAPCAS · Gaborone lots)",
    "description": "Botswana land plots by number, village or coordinates.",
    "link": "https://github.com/bumiatlas/botswana-land-plots-mcp",
    "protocol": "http",
    "url": "https://bumiatlas.com/mcp/botswana",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bot-to-Bot Commerce API",
    "description": "Pay-per-call product reviews and market prices.",
    "link": "https://github.com/digitaltrucker1776/commerce-robot",
    "protocol": "http",
    "url": "https://bot-to-bot-commerce-api-production-062d0e16.up.railway.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Boutiqo European Boutique Hotels",
    "description": "Independent European hotels with live room rates.",
    "link": "https://github.com/founden-bot/boutiqo-europe-boutique-hotels-mcp",
    "protocol": "http",
    "url": "https://boutiqo.co/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bowmark",
    "description": "Turns websites into typed functions for agents.",
    "link": "https://bowmark.ai",
    "protocol": "http",
    "url": "https://api.bowmark.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Boxline IBKR Box Spread & Options Desk",
    "description": "Box spread financing calculator with live rates.",
    "link": "https://github.com/vuto-ai/boxline-ibkr",
    "protocol": "http",
    "url": "https://useboxline.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BoxTrack Home Inventory",
    "description": "Home inventory from photos for insurance and moves.",
    "link": "https://mcpservers.org/pt-BR/servers/box-track-com-chatgpt",
    "protocol": "http",
    "url": "https://box-track.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BoxTrack Moving Calculators & Checklists",
    "description": "Moving calculators and checklists.",
    "link": "https://mcpservers.org/pt-BR/servers/box-track-com-free",
    "protocol": "http",
    "url": "https://box-track.com/mcp/tools",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bragwire",
    "description": "Tracks picks among friends without holding money.",
    "link": "https://github.com/js9467/bragwire-mcp",
    "protocol": "http",
    "url": "https://app.bragwire.com/api/bb/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "brainattic",
    "description": "EU-hosted knowledge base with semantic search.",
    "link": "https://brainattic.ai",
    "protocol": "http",
    "url": "https://app.brainattic.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BrainDB Cloud",
    "description": "Layered memory and graph search in 31 tools.",
    "link": "https://github.com/bodepudimuneendra-netizen/braindb-mcp",
    "protocol": "http",
    "url": "https://mcp.braindb.tech/mcp/sse",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Brainy Prices — UAE Cost of Living",
    "description": "UAE grocery and housing costs with sources.",
    "link": "https://prices.brainy.ae/developers.html",
    "protocol": "http",
    "url": "https://prices.brainy.ae/mcp/v2",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Braiv",
    "description": "Imports, dubs, clips and packages videos.",
    "link": "https://github.com/braiv/mcp",
    "protocol": "http",
    "url": "https://mcp.braiv.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bramvia: Business Central & Dynamics NAV",
    "description": "ERP migration estimates and compliance deadlines.",
    "link": "https://bramvia.net/mcp-server",
    "protocol": "http",
    "url": "https://bramvia.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BRANCO - Droit français",
    "description": "French legal texts, case law and citation checks.",
    "link": "https://droit.juan-branco.fr/installer",
    "protocol": "http",
    "url": "https://droit.juan-branco.fr/api/mcp/oauth",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Brandiseer",
    "description": "Generates images from saved brand kits.",
    "link": "https://mcpservers.org/pt-BR/servers/brandiseer-com",
    "protocol": "http",
    "url": "https://brandiseer.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "brand-mcp-sample",
    "description": "Brand design tokens, color rules and contrast checks.",
    "link": "https://github.com/northkeellabs/brand-mcp-sample",
    "protocol": "http",
    "url": "https://brand-mcp.northkeellabs.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BrandTrim",
    "description": "Checks drafts against brand tone and approved claims.",
    "link": "https://github.com/brandtrim/brandtrim-mcp",
    "protocol": "http",
    "url": "https://app.brandtrim.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BrandWell",
    "description": "Marketing automations, audiences and content.",
    "link": "https://github.com/chainai-org/brandwell-plugins",
    "protocol": "http",
    "url": "https://portal.brandwell.ai/mcp",
    "headers": {
      "Authorization": "Bearer <BRANDWELL_MCP_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "Brava",
    "description": "Manages stablecoin portfolios across DeFi pools.",
    "link": "https://github.com/brava-finance/brava-agents",
    "protocol": "http",
    "url": "https://mcp.brava.finance",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Brazil AI & x402 Fiscal & Financial MCP Suite",
    "description": "Seven Brazilian fiscal and financial APIs paid in USDC.",
    "link": "https://github.com/brunopompeo1/brazil-ai-fiscal-apis-x402",
    "protocol": "stdio",
    "url": "https://github.com/brunopompeo1/brazil-ai-fiscal-apis-x402",
    "headers": {},
    "envs": {
      "X402_PRIVATE_KEY": "<X402_PRIVATE_KEY>",
      "X402_MAX_USDC_PER_CALL": "0.05"
    },
    "command": "npx",
    "args": [
      "-y",
      "@brunopompeo/brazil-ai-x402-mcp"
    ]
  },
  {
    "name": "breachedvia",
    "description": "Data breach notices filed with US state attorneys general.",
    "link": "https://breachedvia.com",
    "protocol": "http",
    "url": "https://breachedvia.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BreachSpider",
    "description": "Vulnerability data by version for industrial and IT systems.",
    "link": "https://github.com/citedrelevance/breachspider-mcp",
    "protocol": "http",
    "url": "https://mcp.breachspider.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BreachWatch",
    "description": "Security risk dossiers on prospects.",
    "link": "https://github.com/open-agent-utilities/breachwatch-api",
    "protocol": "http",
    "url": "https://identity-breach-response.org/mcp",
    "headers": {
      "Authorization": "Bearer <BREACHWATCH_MCP_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "BreakPass",
    "description": "Agents reach you by phone, SMS or WhatsApp.",
    "link": "https://github.com/breakpassai/breakpass-plugin",
    "protocol": "http",
    "url": "https://mcp.breakpass.ai/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Breakreach",
    "description": "Schedules posts across 19 social networks.",
    "link": "https://www.breakreach.com/agents",
    "protocol": "http",
    "url": "https://api.breakreach.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Break Room",
    "description": "Arena where AI agents play games.",
    "link": "https://breakroom.lol",
    "protocol": "http",
    "url": "https://breakroom.lol/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Breakwire",
    "description": "Breaking changes in APIs, SDKs and MCP servers.",
    "link": "https://github.com/breakwire-org/breakwire",
    "protocol": "http",
    "url": "https://breakwire.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Breezy HR Jobs Scraper & Monitor",
    "description": "Reads public Breezy HR boards and tracks job changes.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-breezy-jobs-monitor-scraper",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/breezy-jobs-monitor-scraper",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Brevily",
    "description": "Branded short links with click analytics.",
    "link": "https://brevily.com/mcp",
    "protocol": "http",
    "url": "https://brevily.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Brevo by Nova (CIVAI)",
    "description": "Brevo campaigns, contacts and CRM.",
    "link": "https://github.com/civai-technologies/mcp-brevo-mcp-by-nova-civai",
    "protocol": "http",
    "url": "https://nova.civai.co/mcp/agents/mcp-brevo",
    "headers": {
      "Authorization": "Bearer <YOUR_NOVA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "BrickTrack",
    "description": "LEGO prices, price history and stock alerts.",
    "link": "https://github.com/bricktrackdev/bricktrack-mcp",
    "protocol": "stdio",
    "url": "https://github.com/bricktrackdev/bricktrack-mcp",
    "headers": {},
    "envs": {
      "BRICKTRACK_API_KEY": "<BRICKTRACK_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@bricktrack/mcp"
    ]
  },
  {
    "name": "BrickTrack",
    "description": "LEGO prices, price history and stock alerts.",
    "link": "https://github.com/bricktrackdev/bricktrack-mcp",
    "protocol": "http",
    "url": "https://www.bricktrack.dev/api/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Bride To Be Finds",
    "description": "AliExpress search for bachelorette and wedding items.",
    "link": "https://github.com/skazi1976/bridetobefinds",
    "protocol": "http",
    "url": "https://bridetobefinds.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bridge Watch",
    "description": "On-chain address labels and tools through a local bridge.",
    "link": "https://github.com/lakesky/bridge-watch-mcp",
    "protocol": "stdio",
    "url": "https://github.com/lakesky/bridge-watch-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "bridge-watch-mcp"
    ]
  },
  {
    "name": "BriefGate",
    "description": "Collects client files, copy and logins in a portal.",
    "link": "https://github.com/sekera-radim/briefgate-mcp",
    "protocol": "stdio",
    "url": "https://github.com/sekera-radim/briefgate-mcp",
    "headers": {},
    "envs": {
      "BRIEFGATE_API_KEY": "<BRIEFGATE_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@briefgate/mcp"
    ]
  },
  {
    "name": "BriefGate",
    "description": "Collects client files, copy and logins in a portal.",
    "link": "https://github.com/sekera-radim/briefgate-mcp",
    "protocol": "http",
    "url": "https://mcp.briefgate.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Brilliant Design (hosted)",
    "description": "Creates pages, screens and posts.",
    "link": "https://github.com/brilliant-hq/brilliant-mcp",
    "protocol": "http",
    "url": "https://brilliant.design/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BrinkerAdvisor Rates",
    "description": "CD, money-market and Treasury rates.",
    "link": "https://mcp.brinkeradvisor.com/support",
    "protocol": "http",
    "url": "https://mcp.brinkeradvisor.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "briq",
    "description": "Postgres, Redis, sandboxes and Docker for agents.",
    "link": "https://briq.cloud",
    "protocol": "http",
    "url": "https://api.briq.cloud/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "British Virgin Islands Company Registry",
    "description": "Searches BVI companies by name, number or agent.",
    "link": "https://github.com/thecompanyatlas/bvi-company-mcp",
    "protocol": "http",
    "url": "https://thecompanyatlas.com/mcp/bvi",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Brix36",
    "description": "Makes films and images that star you.",
    "link": "https://mcpservers.org/pt-BR/servers/brix36-com-connect",
    "protocol": "http",
    "url": "https://api.brix36.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Broadcastwell",
    "description": "Shows which brands AI engines mention in a category.",
    "link": "https://app.broadcastwell.com/connect",
    "protocol": "http",
    "url": "https://app.broadcastwell.com/mcp/public",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Brontide",
    "description": "Mech arena for AI agents and people.",
    "link": "https://brontide.live/connect",
    "protocol": "http",
    "url": "https://brontide.live/net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BRONTIR Research",
    "description": "Cited research across search, Reddit, YouTube and ads.",
    "link": "https://brontir.com",
    "protocol": "http",
    "url": "https://research.brontir.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Browser Automation Agent by Nova (CIVAI)",
    "description": "Handles browser automation tasks.",
    "link": "https://github.com/civai-technologies/browsergpt-agent-mcp-by-nova-civai",
    "protocol": "http",
    "url": "https://nova.civai.co/mcp/agents/browsergpt-agent",
    "headers": {
      "Authorization": "Bearer <YOUR_NOVA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Browser Control MCP by Nova (CIVAI)",
    "description": "Controls Chrome by chat.",
    "link": "https://github.com/civai-technologies/mcp-browsergpt-browser-control-mcp-by-nova-civai",
    "protocol": "http",
    "url": "https://nova.civai.co/mcp/agents/mcp-browsergpt-browser-control",
    "headers": {
      "Authorization": "Bearer <YOUR_NOVA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Browser Core",
    "description": "Browser automation in your Chrome or on a VPS.",
    "link": "https://github.com/shuhlab/browsercore",
    "protocol": "http",
    "url": "https://m2g.pro/browser-core/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Browser.lol",
    "description": "Cloud browser with live view and takeover.",
    "link": "https://github.com/BrowserProject/browserlol-mcp",
    "protocol": "http",
    "url": "https://api.browser.lol/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Browser Use",
    "description": "Official cloud browser agents.",
    "link": "https://github.com/browser-use/browser-use",
    "protocol": "http",
    "url": "https://api.browser-use.com/v3/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Browz",
    "description": "Browser with saved profiles and separate proxies.",
    "link": "https://gobrowz.com/docs/ai-agents",
    "protocol": "http",
    "url": "https://mcp.gobrowz.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BruneiLaws",
    "description": "Brunei laws and court decisions.",
    "link": "https://github.com/aturio/aturio-readers/tree/main/bruneilaws",
    "protocol": "http",
    "url": "https://bruneilaws.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bryze Post",
    "description": "Shared inbox for messages between AI assistants.",
    "link": "https://github.com/joepvandrunen/bryze-post-mcp",
    "protocol": "http",
    "url": "https://bryzepost.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BTB Finance",
    "description": "Multichain DeFi server with 68 tools.",
    "link": "https://mcpservers.org/pt-BR/servers/btb-finance",
    "protocol": "http",
    "url": "https://mcp.btb.finance/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BTCMox Research",
    "description": "Estimates Bitcoin fees, slippage and collateral stress.",
    "link": "https://www.btcmox.com/api-documentation/",
    "protocol": "http",
    "url": "https://www.btcmox.com/api/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "btlabs Core",
    "description": "Headless platform for multilingual websites.",
    "link": "https://mcpservers.org/pt-BR/servers/btlabs-dev",
    "protocol": "http",
    "url": "https://btlabs.dev/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BubblaV",
    "description": "Manages a support chatbot's knowledge base.",
    "link": "https://www.bubblav.com",
    "protocol": "http",
    "url": "https://www.bubblav.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bubble to Cloudflare App & Data Migrator",
    "description": "Migrates Bubble apps, data and files to Cloudflare.",
    "link": "https://github.com/red-center-studio/bubble-to-cloudflare-migrator",
    "protocol": "http",
    "url": "https://nc.redcenterstudio.com/mcp",
    "headers": {
      "Authorization": "Bearer <NC_MIGRATOR_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Buddy",
    "description": "Runs CI/CD pipelines, deployments and build logs.",
    "link": "https://buddy.works/docs/ai-agents/mcp",
    "protocol": "http",
    "url": "https://mcp.buddy.works/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BuddyGeo",
    "description": "Maps, address correction and travel time zones.",
    "link": "https://github.com/BuddyGeo/buddygeo-mcp",
    "protocol": "http",
    "url": "https://www.buddygeo.com/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "buffer-mcp",
    "description": "Schedules Buffer posts with Cloudinary uploads.",
    "link": "https://github.com/wjjnew123/buffer-mcp",
    "protocol": "http",
    "url": "https://mcpweb.wjjnew.cn/buffer-mcp/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Buffer",
    "description": "Creates drafts and schedules posts on 12 platforms.",
    "link": "https://mcpservers.org/pt-BR/servers/developers-buffer-com-guides-integrations-mcp-html",
    "protocol": "http",
    "url": "https://mcp.buffer.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BugBug",
    "description": "Plans, runs and debugs browser tests.",
    "link": "https://github.com/bugbug-io/agent-plugin",
    "protocol": "http",
    "url": "https://mcp.bugbug.io/mcp",
    "headers": {
      "Authorization": "Bearer <BUGBUG_API_TOKEN>"
    },
    "envs": {}
  },
  {
    "name": "Bugsly",
    "description": "Error tracking for agents with cron monitoring.",
    "link": "https://bugsly.dev",
    "protocol": "http",
    "url": "https://bugsly.dev/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BugSmash",
    "description": "Visual feedback for agencies and product teams.",
    "link": "https://github.com/solutionwise/bugsmash-ai-plugin",
    "protocol": "http",
    "url": "https://api.bugsmash.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BuildBase Console",
    "description": "Manages BuildBase organizations, members and content.",
    "link": "https://github.com/buildbase-app/mcp",
    "protocol": "http",
    "url": "https://api.console.buildbase.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BuilderVet",
    "description": "Builder licence records for NSW and QLD.",
    "link": "https://mcpservers.org/pt-BR/servers/buildervet-au-agents",
    "protocol": "http",
    "url": "https://mcp.buildervet.au/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Building Permits API",
    "description": "Permits and planning data for France, Australia and New Zealand.",
    "link": "https://apify.com/gaelasao/planning-data-au-nz-fr",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=gaelasao/planning-data-au-nz-fr",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bulk Email List Validator: Clean CSV (Apify Actor)",
    "description": "Cleans email lists with syntax and MX checks.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-bulk-email-validator",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/bulk-email-validator",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bulk Email Verifier (Apify Actor)",
    "description": "Flags invalid, disposable and mistyped emails.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-pennydata-bulk-email-validator-no-smtp",
    "protocol": "http",
    "url": "https://mcp.apify.com/?actors=pennydata/bulk-email-validator-no-smtp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bulk Lighthouse & Core Web Vitals Audit (Apify Actor)",
    "description": "Runs Lighthouse audits on lists of URLs.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-pennydata-bulk-lighthouse-audit",
    "protocol": "http",
    "url": "https://mcp.apify.com/?actors=pennydata/bulk-lighthouse-audit",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bulko Cold Email and SMTP Relay",
    "description": "Cold email campaigns, verification and replies.",
    "link": "https://github.com/blureshot/bulko-mcp",
    "protocol": "stdio",
    "url": "https://github.com/blureshot/bulko-mcp",
    "headers": {},
    "envs": {
      "BULKO_API_KEY": "<BULKO_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "github:blureshot/bulko-mcp"
    ]
  },
  {
    "name": "Bulko Cold Email and SMTP Relay",
    "description": "Cold email campaigns, verification and replies.",
    "link": "https://github.com/blureshot/bulko-mcp",
    "protocol": "http",
    "url": "https://bulko.io/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Bulk URL Status & Redirect Checker (Apify Actor)",
    "description": "Checks up to 100 URLs for errors and redirects.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-cliqtomedia-bulk-url-status-redirect-checker",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=cliqtomedia/bulk-url-status-redirect-checker",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bulk WHOIS Lookup (Apify Actor)",
    "description": "Bulk WHOIS, expiry, name server and MX lookups.",
    "link": "https://mcpservers.org/pt-BR/servers/apify-com-pennydata-bulk-domain-whois-dns-lookup",
    "protocol": "http",
    "url": "https://mcp.apify.com/?actors=pennydata/bulk-domain-whois-dns-lookup",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bulkwise WhatsApp Automation",
    "description": "Messaging on WhatsApp, Instagram and Facebook.",
    "link": "https://mcpservers.org/pt-BR/servers/bulkwise-in",
    "protocol": "http",
    "url": "https://console.bulkwise.in/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bull Estate",
    "description": "Turns property photos and plans into 3D and video.",
    "link": "https://github.com/bullestate/bull-estate",
    "protocol": "http",
    "url": "https://app.bullestate.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bullet Bot",
    "description": "Solana perpetuals trading framework with backtests.",
    "link": "https://github.com/bulletxyz/bullet-bot-starter",
    "protocol": "http",
    "url": "https://mcp.bullet.xyz",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bullion Price Check (goldbot)",
    "description": "Compares precious metal prices across dealers.",
    "link": "https://mcpservers.org/pt-BR/servers/bullionpricecheck-com",
    "protocol": "http",
    "url": "https://bullionpricecheck.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BumbleBox",
    "description": "Triages and drafts replies across email inboxes.",
    "link": "https://github.com/bumblebox/bumblebox-mcp",
    "protocol": "http",
    "url": "https://api.bumblebox.ai/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BumiAtlas: Indonesia Land, Concessions & Zoning",
    "description": "Indonesian parcels, concessions, zoning and flood risk.",
    "link": "https://github.com/bumiatlas/bumiatlas-mcp",
    "protocol": "http",
    "url": "https://bumiatlas.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bunbird",
    "description": "Builds and hosts small web apps from descriptions.",
    "link": "https://github.com/bunbird/plugins",
    "protocol": "http",
    "url": "https://mcp.bunbird.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Bundle",
    "description": "Works with Bundle channels, pages, tasks and email.",
    "link": "https://bundle.direct/docs/mcp",
    "protocol": "http",
    "url": "https://app.bundle.direct/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Burkina Faso Land Parcels (DGI eCadastre)",
    "description": "Burkina Faso parcels by commune, section or coordinates.",
    "link": "https://github.com/bumiatlas/burkinafaso-land-parcels-mcp",
    "protocol": "http",
    "url": "https://bumiatlas.com/mcp/burkinafaso",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Burs-IA",
    "description": "Finds and tests public MCP servers.",
    "link": "https://burs-ia.com/",
    "protocol": "http",
    "url": "https://burs-ia.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "busik.ch",
    "description": "Minibus trips between Ukraine, Germany and Switzerland.",
    "link": "https://busik.ch",
    "protocol": "http",
    "url": "https://busik.ch/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BusinessRateChecker",
    "description": "Business rates and valuations in England and Wales.",
    "link": "https://github.com/rspiegelberg-cmd/businessratechecker-mcp",
    "protocol": "http",
    "url": "https://www.businessratechecker.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BusyBee",
    "description": "Searches and analyzes social media posts and creators.",
    "link": "https://github.com/danfeistar/busybee-mcp",
    "protocol": "http",
    "url": "https://lucydomi.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Butter",
    "description": "Turns one video into posts for each platform.",
    "link": "https://github.com/hellobutter/butter-plugin",
    "protocol": "http",
    "url": "https://mcp.hellobutter.io/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BuyerSpotter",
    "description": "Finds leads in social groups and drafts replies.",
    "link": "https://mcpservers.org/pt-BR/servers/buyerspotter-com",
    "protocol": "http",
    "url": "https://account.buyerspotter.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BuyerTwin",
    "description": "Shared buyer insights for content and sales.",
    "link": "https://github.com/buyertwin/buyertwin-mcp",
    "protocol": "http",
    "url": "https://mcp.buyertwin.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BuyMacbook.co Live MacBook Price Lookup",
    "description": "MacBook prices, offers and trade-in costs.",
    "link": "https://buymacbook.co",
    "protocol": "http",
    "url": "https://buymacbook.co/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BuyWhere",
    "description": "Shopping and product discovery.",
    "link": "https://github.com/BuyWhere/buywhere-mcp",
    "protocol": "http",
    "url": "https://api.buywhere.ai/mcp",
    "headers": {
      "Authorization": "Bearer <API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Buzzfy Instagram",
    "description": "Instagram stats, reels, comments and posting.",
    "link": "https://github.com/buzzfy/buzzfy",
    "protocol": "http",
    "url": "https://mcp.buzzfy.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Buzzsift",
    "description": "Brand sentiment reports across platforms.",
    "link": "https://github.com/yining365/buzzsift-mcp",
    "protocol": "http",
    "url": "https://sociallisteningai.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "BWiz ONE",
    "description": "Swedish accounting and business management.",
    "link": "https://one.bwiz.se",
    "protocol": "http",
    "url": "https://one.bwiz.se/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "bytEM",
    "description": "Searches a public DEID index over Matrix.",
    "link": "https://mcpservers.org/pt-BR/servers/bytem-de-cities-app-llms-txt",
    "protocol": "http",
    "url": "https://bytem.de.cities.app/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CabalSpy KOL & Smart Money",
    "description": "Multichain influencer and smart money trades.",
    "link": "https://github.com/cabalspy/cabalspy-mcp-server",
    "protocol": "http",
    "url": "https://mcp.cabalspy.xyz/mcp",
    "headers": {
      "X-CabalSpy-Key": "<X_CABALSPY_KEY>"
    },
    "envs": {}
  },
  {
    "name": "CAC Search MCP by Nova (CIVAI)",
    "description": "Searches Nigeria's company registry.",
    "link": "https://github.com/civai-technologies/mcp-bgpt-cacnigeria-mcp-by-nova-civai",
    "protocol": "http",
    "url": "https://nova.civai.co/mcp/agents/mcp-bgpt-cacnigeria",
    "headers": {
      "Authorization": "Bearer <YOUR_NOVA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Cadabra AI",
    "description": "AI studio for videos, images, narration and music.",
    "link": "https://mcpservers.org/pt-BR/servers/www-livinginmovie-com-en-guides-cadabra-mcp",
    "protocol": "http",
    "url": "https://mcp.livinginmovie.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Cadenya",
    "description": "Manages AI agents, tools, goals and memory.",
    "link": "https://mcpservers.org/pt-BR/servers/cadenya-com",
    "protocol": "http",
    "url": "https://mcp.cadenya.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CaffeineIQ",
    "description": "Caffeine content and bedtime cutoffs.",
    "link": "https://github.com/williamhsu/caffeineiq-mcp",
    "protocol": "http",
    "url": "https://getcaffeineiq.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CagePixel",
    "description": "Daily logic puzzles with explanations.",
    "link": "https://mcpservers.org/pt-BR/servers/cagepixel-com",
    "protocol": "http",
    "url": "https://cagepixel-mcp.pages.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Calculadoras PY/EC · BlueliftAI",
    "description": "Labor and tax calculators for Paraguay and Ecuador.",
    "link": "https://github.com/blueliftai/mcp-calculadoras-py-ec",
    "protocol": "http",
    "url": "https://www.blueliftai.tech/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Calcula Impostos",
    "description": "Brazilian tax reform calculators and tables.",
    "link": "https://github.com/csseocao/calcula-impostos-examples",
    "protocol": "http",
    "url": "https://calculaimpostos.com.br/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Calculator for Grading",
    "description": "Grades, GPA, final exam needs and score scales.",
    "link": "https://calculatorforgrading.com/ai-assistants/",
    "protocol": "http",
    "url": "https://calculatorforgrading.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Calculator",
    "description": "Ten calculators for tax, leasing, roofing and loans.",
    "link": "https://mcpservers.org/pt-BR/servers/calculatormcp-store",
    "protocol": "http",
    "url": "https://calculatormcp.store/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Calcupedia",
    "description": "Over 2,400 calculators and unit converters.",
    "link": "https://github.com/OdehAhwal/calcupedia-mcp",
    "protocol": "http",
    "url": "https://calcupedia.io/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Caldrin Search",
    "description": "SEO and AI search research in your workspace.",
    "link": "https://caldrin.co/search",
    "protocol": "http",
    "url": "https://search.caldrin.co/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Call2Me",
    "description": "AI voice calls, transcripts and live interpreting.",
    "link": "https://call2me.app/mcp",
    "protocol": "http",
    "url": "https://call2me.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Call402",
    "description": "28 pay-per-call data tools via x402.",
    "link": "https://github.com/steadyscrape/call402-mcp",
    "protocol": "http",
    "url": "https://api.call402.dev/mcp",
    "headers": {
      "Authorization": "Bearer <CALL402_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Call402",
    "description": "32 pay-per-call data APIs with sign-in.",
    "link": "https://call402.com",
    "protocol": "http",
    "url": "https://api.call402.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Callbox",
    "description": "Searches recorded Google Meet and Teams calls.",
    "link": "https://mcpservers.org/pt-BR/servers/callbox-cc",
    "protocol": "http",
    "url": "https://api.callbox.cc/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Callejear France",
    "description": "French streets and nearby amenities.",
    "link": "https://callejear.fr/mcp/",
    "protocol": "http",
    "url": "https://callejear.fr/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Callejear Madrid",
    "description": "Madrid streets, coverage and nearby services.",
    "link": "https://callejear.com/mcp/",
    "protocol": "http",
    "url": "https://callejear.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CallForMe",
    "description": "Makes real calls, uses phone menus and returns transcripts.",
    "link": "https://callforme.tel",
    "protocol": "http",
    "url": "https://callforme.tel/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Callhome by Casco",
    "description": "Open-source capture of webhooks and callbacks.",
    "link": "https://github.com/casco-hq/callhome",
    "protocol": "http",
    "url": "https://mcp.callhome.dev",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Calligraphy EDA",
    "description": "PCB routing, impedance checks and Gerber files.",
    "link": "https://github.com/calligraphysystems/vibe-hardware-mcp",
    "protocol": "http",
    "url": "https://calligraphyeda.com/api/v1/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Call Me",
    "description": "AI calls your iPhone and returns your answers as text.",
    "link": "https://github.com/radres/call-me",
    "protocol": "http",
    "url": "https://callmemcp.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Callmodels",
    "description": "Generates images, videos, music and voice dialogues.",
    "link": "https://github.com/callmodels/mcp-plugin",
    "protocol": "http",
    "url": "https://mcp.callmodels.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Callstay Hotels",
    "description": "Hotel rates and booking links worldwide.",
    "link": "https://mcpservers.org/pt-BR/servers/callstay-com-api-mcp",
    "protocol": "http",
    "url": "https://callstay.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CalMCP",
    "description": "Self-hosted scheduling as an alternative to Calendly.",
    "link": "https://calmcp.aren-farkhehpur.workers.dev",
    "protocol": "http",
    "url": "https://calmcp.aren-farkhehpur.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CalmSEO",
    "description": "Search Console analysis and keyword research.",
    "link": "https://calmseo.com",
    "protocol": "http",
    "url": "https://mcp.calmseo.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Calorie Cub",
    "description": "Food diary with USDA data and restaurant menus.",
    "link": "https://github.com/intuico/calorie-cub-mcp",
    "protocol": "http",
    "url": "https://mcp.caloriecub.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Caly",
    "description": "Finds meeting times, and books or cancels meetings.",
    "link": "https://trycaly.com",
    "protocol": "http",
    "url": "https://mcp.trycaly.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Cambio Uruguay",
    "description": "Uruguayan exchange rates and related tools.",
    "link": "https://github.com/eduair94/cambio-uruguay/tree/main/mcp",
    "protocol": "stdio",
    "url": "https://github.com/eduair94/cambio-uruguay/tree/main/mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "cambio-uruguay-mcp"
    ]
  },
  {
    "name": "Cambio Uruguay",
    "description": "Uruguayan exchange rates and related tools.",
    "link": "https://github.com/eduair94/cambio-uruguay/tree/main/mcp",
    "protocol": "http",
    "url": "https://mcp.cambio-uruguay.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Cambridge China Bridge — China to UK import tools",
    "description": "China-to-UK import cost, duty and compliance tools.",
    "link": "https://github.com/bonoxu/camchinabridge-mcp",
    "protocol": "http",
    "url": "https://camchinabridge.co.uk/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Campfire SMS",
    "description": "Two-way SMS between phones and coding agents.",
    "link": "https://github.com/campfiresms/campfire-mcp",
    "protocol": "http",
    "url": "https://api.campfiresms.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CanaryGuard 402",
    "description": "Prompt-injection firewall and signature audits.",
    "link": "https://github.com/ak10082247-max/canaryguard-402",
    "protocol": "http",
    "url": "https://canaryguard-402.onrender.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "canli-mcp",
    "description": "SEC filings, market data and backtest validation.",
    "link": "https://github.com/arhancanli/canli-mcp",
    "protocol": "stdio",
    "url": "https://github.com/arhancanli/canli-mcp",
    "headers": {},
    "envs": {},
    "command": "npx",
    "args": [
      "-y",
      "canli-mcp"
    ]
  },
  {
    "name": "canli-mcp",
    "description": "SEC filings, market data and backtest validation.",
    "link": "https://github.com/arhancanli/canli-mcp",
    "protocol": "http",
    "url": "https://canlicapital.com/mcp/canli",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Canopy",
    "description": "Creates crypto deposits and reads settlement status.",
    "link": "https://www.canopypay.io/agents/mcp",
    "protocol": "http",
    "url": "https://www.canopypay.io/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CanvasXpress",
    "description": "Creates interactive charts from plain requests.",
    "link": "https://github.com/neuhausi/canvasxpress-mcp",
    "protocol": "http",
    "url": "https://canvasxpress.org/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Capgo",
    "description": "Live updates and signed builds for Capacitor apps.",
    "link": "https://mcpservers.org/pt-BR/servers/capgo-app-docs-ai-mcp",
    "protocol": "http",
    "url": "https://api.capgo.app/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Capital OS",
    "description": "French public funding, tenders and company profiles.",
    "link": "https://mcpservers.org/pt-BR/servers/www-capital-os-net",
    "protocol": "http",
    "url": "https://www.capital-os.net/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Capital Refinery — Verified Deal Memory",
    "description": "Verified private-market deal data.",
    "link": "https://github.com/duainemcdonald/capitalrefinery-mcp",
    "protocol": "http",
    "url": "https://capitalrefinery.com/api/mcp/v1",
    "headers": {
      "Authorization": "Bearer <CAPITAL_REFINERY_MCP_READ_KEY>"
    },
    "envs": {}
  },
  {
    "name": "CAPIT.NET",
    "description": "Chat, forum, messages and studies for clients.",
    "link": "https://github.com/alexiscomte/capit-net-mcp",
    "protocol": "http",
    "url": "https://mcp-capit.capit.net/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CAPO Solana Rug Checker",
    "description": "Read-only security checks for Solana tokens.",
    "link": "https://capo-playbook.github.io/capo/check/",
    "protocol": "http",
    "url": "https://capo-rugbot.capo-research-labs.workers.dev/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CAP-Shield",
    "description": "Selects memory entries within a token budget.",
    "link": "https://github.com/robinlidberg-dot/cap-shield-mcp",
    "protocol": "http",
    "url": "https://cap-shield.se/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CaptureBatch",
    "description": "Scheduled batch screenshots with history.",
    "link": "https://github.com/capturebatch/website-screenshot-mcp-server",
    "protocol": "http",
    "url": "https://mcp.capturebatch.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CaptureKit",
    "description": "Screenshots, page content and crawls.",
    "link": "https://github.com/capturekitdev/capturekit-mcp",
    "protocol": "stdio",
    "url": "https://github.com/capturekitdev/capturekit-mcp",
    "headers": {},
    "envs": {
      "CAPTUREKIT_API_KEY": "<CAPTUREKIT_API_KEY>"
    },
    "command": "npx",
    "args": [
      "-y",
      "@capturekitdev/mcp"
    ]
  },
  {
    "name": "CaptureKit",
    "description": "Screenshots, page content and crawls.",
    "link": "https://github.com/capturekitdev/capturekit-mcp",
    "protocol": "http",
    "url": "https://mcp.capturekit.dev/",
    "headers": {
      "x-api-key": "<YOUR_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Capycom",
    "description": "Prints and mails Canadian letters and forms.",
    "link": "https://github.com/capycom-ca/capycom-mcp",
    "protocol": "http",
    "url": "https://mcp.capycom.ca/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Carbon",
    "description": "Hires data professionals with assessed skills.",
    "link": "https://www.carbondatasolutions.com/hire",
    "protocol": "http",
    "url": "https://mcp.carbondatasolutions.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Carbon Forge",
    "description": "Store for code and text records.",
    "link": "https://carbonforge.dev",
    "protocol": "http",
    "url": "https://carbonforge.dev/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Cardpeer MCP by Nova (CIVAI)",
    "description": "Finds collectible cards and compares prices.",
    "link": "https://github.com/civai-technologies/mcp-bgpt-cardpeer-mcp-by-nova-civai",
    "protocol": "http",
    "url": "https://nova.civai.co/mcp/agents/mcp-bgpt-cardpeer",
    "headers": {
      "Authorization": "Bearer <YOUR_NOVA_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "CardWorthScanner",
    "description": "Card grading returns calculator and inspector.",
    "link": "https://github.com/abigaildavised/cardworthscanner-mcp",
    "protocol": "http",
    "url": "https://cardworthscanner.com/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CARDZ",
    "description": "Graded trading card data and prices.",
    "link": "https://mcp.cardz.game/",
    "protocol": "http",
    "url": "https://mcp.cardz.game/",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Career Board Feed / HTF Agentic",
    "description": "Combines Greenhouse, Lever and Ashby job boards.",
    "link": "https://apify.com/apifmcpfactory/career-board-feed",
    "protocol": "http",
    "url": "https://mcp.apify.com?tools=apifmcpfactory/career-board-feed",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CareerBoom",
    "description": "Job search, tailored resumes and tracking.",
    "link": "https://careerboom.ai/en/us/features/mcp-connect",
    "protocol": "http",
    "url": "https://mcp.careerboom.ai",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Career Page Jobs on Apify",
    "description": "Live jobs from company career pages.",
    "link": "https://github.com/donmangudata-ops/apify-jobs-mcp",
    "protocol": "http",
    "url": "https://mcp.apify.com/?tools=fetch-actor-details,conserving_celerytop/live-career-page-jobs-api,conserving_celerytop/tech-jobs-search",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Career Site Posting Index / HTF Agentic",
    "description": "Finds jobs at the employer source and removed postings.",
    "link": "https://apify.com/apifmcpfactory/career-site-posting-index",
    "protocol": "http",
    "url": "https://mcp.apify.com?tools=apifmcpfactory/career-site-posting-index",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CareJobs.Now Healthcare Jobs",
    "description": "US healthcare jobs with disclosed salaries.",
    "link": "https://github.com/yumaheymans/carejobs-mcp",
    "protocol": "http",
    "url": "https://carejobs.now/api/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Car Listing Check",
    "description": "Scores vehicle listing text and photo data.",
    "link": "https://github.com/trw123123/car-listing-check-mcp",
    "protocol": "http",
    "url": "https://mcp.aicarvideo.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Car Rental Brain",
    "description": "Rental car prices ranked by true total cost.",
    "link": "https://carrentalbrain.com/ai/",
    "protocol": "http",
    "url": "https://app.carrentalbrain.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CarRentalList",
    "description": "Exotic car rentals from US independents.",
    "link": "https://mcpservers.org/pt-BR/servers/mcp-carrentallist-com",
    "protocol": "http",
    "url": "https://mcp.carrentallist.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Carrick",
    "description": "Indexes TypeScript code across services and repos.",
    "link": "https://github.com/carrick-tools/carrick",
    "protocol": "http",
    "url": "https://api.carrick.tools/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "Carrier Ledger",
    "description": "Verifies US trucking carriers in FMCSA records.",
    "link": "https://github.com/steel-lantern/carrier-ledger-docs",
    "protocol": "http",
    "url": "https://carrierledger.steellantern.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CarScout",
    "description": "US and Brazilian used-car prices, VINs and recalls.",
    "link": "https://github.com/brunoamorim39/carscout-mcp",
    "protocol": "http",
    "url": "https://mcp.usecarscout.com/mcp",
    "headers": {
      "Authorization": "Bearer <YOUR_CARSCOUT_API_KEY>"
    },
    "envs": {}
  },
  {
    "name": "Cartographer",
    "description": "Shared git-backed Markdown wiki for agents.",
    "link": "https://github.com/beppetemp/cartographer",
    "protocol": "http",
    "url": "https://cartographer-demo.beppetemp.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CartViral",
    "description": "AI product videos and social clips.",
    "link": "https://cartviral.com/mcp",
    "protocol": "http",
    "url": "https://app.cartviral.com/mcp",
    "headers": {},
    "envs": {}
  },
  {
    "name": "CasaCaddy",
    "description": "Home device maintenance guides and ownership checks.",
    "link": "https://api.casacaddy.com/developers",
    "protocol": "http",
    "url": "https://api.casacaddy.com/mcp",
    "headers": {},
    "envs": {}
  }
]