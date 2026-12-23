// transcript.mjs — extract verbatim assistant messages from the Devin
// session store into a single markdown file, plus a file inventory.
//
// Usage:
//   node script/transcript.mjs (--prompt="<substring>" | --anchor=<node_id>)
//       [--until-prompt="<substring>"] [--until=<node_id>]
//       [--since=<ISO-date|epoch-sec>] [--first]
//       [--session=<session_id>]
//       [--out=logs/assistant-transcript-<a>-<b>.md]
//       [--no-files]
//
//   --prompt=S       anchor = a user node whose content contains S
//                    (default: LAST match; --first takes the earliest —
//                    needed when a later prompt re-pastes the same text).
//   --anchor=N       anchor = explicit node_id (skip content search).
//                    Assistant messages AFTER this node are extracted.
//   --until-prompt=S stop BEFORE the next user node containing S
//                    (default: through the end of the session).
//   --until=N        stop BEFORE node_id N (explicit alternative).
//   --since=T        file-inventory cutoff: ISO date or epoch seconds
//                    (default: anchor's created_at).
//   --session=S      restrict to session id (default: anchor's session).
//   --out=P          output path (default logs/transcript-<anchor>-<end>.md).
//   --no-files       skip the changed-files inventory.
//
// Output format: `** i **` heading per message, verbatim content, `---`
// separators — matching the established transcript convention.
// File inventory: tracked + untracked files under cwd with mtime >= the
// anchor prompt's created_at, excluding .git/node_modules/dist.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = {};
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/s);
  if (m) args[m[1]] = m[2] ?? true;
}
const DB = args.db ??
  path.join(os.homedir(), 'AppData/Roaming/devin/cli/sessions.db');

const db = new DatabaseSync(DB, { readOnly: true });

function findUserNode(substr, first = false) {
  const order = first ? 'ASC' : 'DESC';
  return db.prepare(
    `SELECT node_id, session_id, created_at FROM message_nodes
     WHERE chat_message LIKE ?
       AND json_extract(chat_message,'$.role') = 'user'
     ORDER BY node_id ${order} LIMIT 1`)
    .get(`%${substr}%`);
}

let anchor;
if (args.anchor) {
  anchor = db.prepare(
    `SELECT node_id, session_id, created_at FROM message_nodes
     WHERE node_id = ?`).get(+args.anchor);
  if (!anchor) { console.error('no node with id ' + args.anchor); process.exit(1); }
} else if (args.prompt) {
  anchor = findUserNode(args.prompt, !!args.first);
  if (!anchor) { console.error('no user node matches --prompt'); process.exit(1); }
} else {
  console.error('usage: --prompt="<substring>" or --anchor=<node_id> required');
  process.exit(1);
}

let hi;
if (args.until) {
  hi = +args.until;
} else if (args['until-prompt']) {
  // first user node AFTER the anchor matching the until pattern
  const until = db.prepare(
    `SELECT node_id FROM message_nodes
     WHERE chat_message LIKE ? AND node_id > ?
       AND json_extract(chat_message,'$.role') = 'user'
     ORDER BY node_id LIMIT 1`)
    .get(`%${args['until-prompt']}%`, anchor.node_id);
  if (!until) console.error('warning: no node matches --until-prompt; using end of session');
  hi = until ? until.node_id : 1 << 30;
} else {
  hi = 1 << 30;
}

const rows = db.prepare(
  `SELECT node_id, chat_message, created_at FROM message_nodes
   WHERE session_id = ? AND node_id > ? AND node_id < ? ORDER BY node_id`)
  .all(args.session ?? anchor.session_id, anchor.node_id, hi);

// dedupe by message_id: latest row wins the content, first node sets order
const byId = new Map();
for (const r of rows) {
  let m; try { m = JSON.parse(r.chat_message); } catch { continue; }
  if (m.role !== 'assistant') continue;
  const prev = byId.get(m.message_id);
  // duplicate stream rows can carry empty content after the real one —
  // prefer whichever copy actually has text
  byId.set(m.message_id, {
    node: prev ? prev.node : r.node_id,
    content: (m.content ?? '') || (prev ? prev.content : ''),
  });
}
const msgs = [...byId.values()].sort((a, b) => a.node - b.node);
const endNode = msgs.length ? msgs[msgs.length - 1].node : anchor.node_id;

// inventory cutoff: explicit --since wins, else the anchor's own timestamp
let sinceMs = anchor.created_at * 1000;
if (args.since) {
  const s = String(args.since);
  sinceMs = /^\d+$/.test(s) ? +s * 1000 : Date.parse(s);
  if (!Number.isFinite(sinceMs)) { console.error('bad --since'); process.exit(1); }
}

let out = `# Assistant transcript — session ${anchor.session_id}\n`;
out += `# anchor: node ${anchor.node_id} (${new Date(anchor.created_at * 1000).toISOString()})`;
out += `  prompt match: ${JSON.stringify(String(args.prompt).slice(0, 80))}\n`;
out += `# range: nodes ${anchor.node_id + 1}..${hi - 1}`;
out += `  (${msgs.length} unique assistant messages)\n\n`;
msgs.forEach((m, i) => { out += `** ${i} **\n\n${m.content}\n\n---\n\n`; });

if (!args['no-files']) {
  const skip = new Set(['.git', 'node_modules', 'dist']);
  const files = [];
  const walk = d => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (!skip.has(f.name)) walk(p); }
      else if (fs.statSync(p).mtimeMs >= sinceMs) files.push(p);
    }
  };
  try { walk('.'); } catch (e) { console.error('walk error:', e.message); }
  files.sort();
  out += `# Files created/modified since ${new Date(sinceMs).toISOString()}`;
  out += ` (${files.length} files)\n\n`;
  for (const f of files) out += `- ${f.split(path.sep).join('/')}\n`;
}

const outPath = args.out ?? `logs/transcript-${anchor.node_id}-${endNode}.md`;
fs.writeFileSync(outPath, out);
console.log(`anchor node ${anchor.node_id} @ ${new Date(anchor.created_at * 1000).toISOString()}`);
console.log(`wrote ${msgs.length} messages -> ${outPath}`);
