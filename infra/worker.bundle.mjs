// infra/scenes.mjs
var scenes = [
  { title: "Sistema para gest\xE3o empresarial", contact: "Marina Costa", company: "Atlas Gest\xE3o", type: "Reuni\xE3o", topic: "Prazo", lines: [
    ["Vendedor", "Ol\xE1, Marina. Como funciona a gest\xE3o hoje?"],
    ["Cliente", "Usamos planilhas e precisamos integrar o estoque ao financeiro."],
    ["Vendedor", "Podemos criar um sistema com essas duas \xE1reas."],
    ["Cliente", "Precisamos come\xE7ar em sessenta dias. O or\xE7amento \xE9 de quarenta mil reais."],
    ["Vendedor", "Vou enviar a proposta amanh\xE3 e marcar uma demonstra\xE7\xE3o na sexta-feira."]
  ] },
  { title: "Renova\xE7\xE3o de servi\xE7o recorrente", contact: "Rafael Lima", company: "Horizonte Servi\xE7os", type: "Liga\xE7\xE3o", topic: "Pre\xE7o", lines: [
    ["Vendedor", "Ol\xE1, Rafael. Vamos conversar sobre a renova\xE7\xE3o?"],
    ["Cliente", "Achei caro. Um concorrente ofereceu um pre\xE7o menor."],
    ["Vendedor", "Quais servi\xE7os est\xE3o inclu\xEDdos na outra proposta?"],
    ["Cliente", "A proposta inclui suporte, mas ainda preciso conversar com meu s\xF3cio."],
    ["Vendedor", "Vou preparar uma compara\xE7\xE3o e retornar na segunda-feira."]
  ] },
  { title: "Alinhamento de proposta comercial", contact: "Beatriz Nunes", company: "Norte Consultoria", type: "Reuni\xE3o", topic: "Decis\xF5es", lines: [
    ["Vendedor", "Vamos alinhar os pr\xF3ximos passos da proposta."],
    ["Cliente", "Envie a proposta amanh\xE3. Podemos fazer uma demonstra\xE7\xE3o na sexta-feira."],
    ["Vendedor", "Tamb\xE9m vou agendar uma reuni\xE3o com o respons\xE1vel financeiro na segunda-feira."],
    ["Cliente", "Combinado. Eu confirmo os participantes hoje."]
  ] },
  { title: "D\xFAvida t\xE9cnica com especialista", contact: "Andr\xE9 Rocha", company: "V\xE9rtice Im\xF3veis", type: "Liga\xE7\xE3o", topic: "Transfer\xEAncia", lines: [
    ["Vendedor", "Como posso ajudar com a integra\xE7\xE3o?"],
    ["Cliente", "Precisamos saber se a integra\xE7\xE3o suporta nosso sistema atual."],
    ["Vendedor", "Vou transferir para o especialista t\xE9cnico com o contexto da conversa."],
    ["Especialista", "Vou verificar a documenta\xE7\xE3o e retornar amanh\xE3."]
  ] },
  { title: "Avalia\xE7\xE3o de atendimento comercial", contact: "Camila Alves", company: "Prisma Marketing", type: "Reuni\xE3o", topic: "Qualidade", lines: [
    ["Vendedor", "Ol\xE1, Camila. Quais s\xE3o as prioridades da equipe?"],
    ["Cliente", "Queremos acompanhar os leads e reduzir o tempo de resposta."],
    ["Vendedor", "Podemos organizar o funil e configurar alertas. Qual \xE9 o prazo?"],
    ["Cliente", "Queremos iniciar no pr\xF3ximo m\xEAs."],
    ["Vendedor", "Vou enviar uma proposta amanh\xE3."]
  ] },
  { title: "Conversa de demonstra\xE7\xE3o por voz", contact: "Lucas Ferreira", company: "Aurora Digital", type: "Reuni\xE3o", topic: "Microfone", lines: [
    ["Vendedor", "Ol\xE1, vamos conhecer sua opera\xE7\xE3o. Qual \xE9 a principal dificuldade?"],
    ["Cliente", "Precisamos acompanhar as oportunidades e os retornos."],
    ["Vendedor", "Vou criar uma tarefa para amanh\xE3 e preparar uma demonstra\xE7\xE3o."],
    ["Cliente", "\xD3timo. O or\xE7amento ser\xE1 definido pelo diretor."]
  ] }
];

// infra/timing.json
var timing_default = [[{ speaker: "Vendedor", text: "Ol\xE1, Marina. Como funciona a gest\xE3o hoje?", start: 0, end: 3.86 }, { speaker: "Cliente", text: "Usamos planilhas e precisamos integrar o estoque ao financeiro.", start: 3.86, end: 8.58 }, { speaker: "Vendedor", text: "Podemos criar um sistema com essas duas \xE1reas.", start: 8.58, end: 12.29 }, { speaker: "Cliente", text: "Precisamos come\xE7ar em sessenta dias. O or\xE7amento \xE9 de quarenta mil reais.", start: 12.29, end: 18.41 }, { speaker: "Vendedor", text: "Vou enviar a proposta amanh\xE3 e marcar uma demonstra\xE7\xE3o na sexta-feira.", start: 18.41, end: 23.66 }], [{ speaker: "Vendedor", text: "Ol\xE1, Rafael. Vamos conversar sobre a renova\xE7\xE3o?", start: 0, end: 4.66 }, { speaker: "Cliente", text: "Achei caro. Um concorrente ofereceu um pre\xE7o menor.", start: 4.66, end: 9.09 }, { speaker: "Vendedor", text: "Quais servi\xE7os est\xE3o inclu\xEDdos na outra proposta?", start: 9.09, end: 13.08 }, { speaker: "Cliente", text: "A proposta inclui suporte, mas ainda preciso conversar com meu s\xF3cio.", start: 13.08, end: 18.67 }, { speaker: "Vendedor", text: "Vou preparar uma compara\xE7\xE3o e retornar na segunda-feira.", start: 18.67, end: 23.06 }], [{ speaker: "Vendedor", text: "Vamos alinhar os pr\xF3ximos passos da proposta.", start: 0, end: 3.48 }, { speaker: "Cliente", text: "Envie a proposta amanh\xE3. Podemos fazer uma demonstra\xE7\xE3o na sexta-feira.", start: 3.48, end: 9.35 }, { speaker: "Vendedor", text: "Tamb\xE9m vou agendar uma reuni\xE3o com o respons\xE1vel financeiro na segunda-feira.", start: 9.35, end: 15.24 }, { speaker: "Cliente", text: "Combinado. Eu confirmo os participantes hoje.", start: 15.24, end: 19.38 }], [{ speaker: "Vendedor", text: "Como posso ajudar com a integra\xE7\xE3o?", start: 0, end: 2.9 }, { speaker: "Cliente", text: "Precisamos saber se a integra\xE7\xE3o suporta nosso sistema atual.", start: 2.9, end: 7.78 }, { speaker: "Vendedor", text: "Vou transferir para o especialista t\xE9cnico com o contexto da conversa.", start: 7.78, end: 13.06 }, { speaker: "Especialista", text: "Vou verificar a documenta\xE7\xE3o e retornar amanh\xE3.", start: 13.06, end: 17.04 }], [{ speaker: "Vendedor", text: "Ol\xE1, Camila. Quais s\xE3o as prioridades da equipe?", start: 0, end: 4.39 }, { speaker: "Cliente", text: "Queremos acompanhar os leads e reduzir o tempo de resposta.", start: 4.39, end: 8.94 }, { speaker: "Vendedor", text: "Podemos organizar o funil e configurar alertas. Qual \xE9 o prazo?", start: 8.94, end: 14.4 }, { speaker: "Cliente", text: "Queremos iniciar no pr\xF3ximo m\xEAs.", start: 14.4, end: 17.01 }, { speaker: "Vendedor", text: "Vou enviar uma proposta amanh\xE3.", start: 17.01, end: 19.71 }], [{ speaker: "Vendedor", text: "Ol\xE1, vamos conhecer sua opera\xE7\xE3o. Qual \xE9 a principal dificuldade?", start: 0, end: 5.93 }, { speaker: "Cliente", text: "Precisamos acompanhar as oportunidades e os retornos.", start: 5.93, end: 10.23 }, { speaker: "Vendedor", text: "Vou criar uma tarefa para amanh\xE3 e preparar uma demonstra\xE7\xE3o.", start: 10.23, end: 14.95 }, { speaker: "Cliente", text: "\xD3timo. O or\xE7amento ser\xE1 definido pelo diretor.", start: 14.95, end: 19.02 }]];

// infra/seed.mjs
var companies = ["Vozera Comercial", "Horizonte Consultoria", "Prisma Neg\xF3cios"];
var roles = ["admin", "gestor", "vendedor", "analista", "participante"];
var kinds = ["contacts", "opportunities", "meetings", "tasks", "playbooks", "objections", "evaluations", "suggestions", "feedback", "teams", "users", "settings"];
var iso = (offset) => {
  let d = /* @__PURE__ */ new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
};
function seed(company = 0) {
  let rows = [];
  let add = (kind, id, data) => rows.push({ kind, id, data });
  const people = ["Ana Martins", "Pedro Almeida", "Luiza Ribeiro", "Bruno Ferreira", "Carla Mendes", "Diego Santos"];
  people.forEach((name, i) => add("users", "v" + (i + 1), { name, team: "e" + (i % 2 + 1), role: "vendedor", active: true }));
  ["Equipe Consultiva", "Equipe de Expans\xE3o"].forEach((name, i) => add("teams", "e" + (i + 1), { name, leader: people[i] }));
  const names = ["Marina Costa", "Rafael Lima", "Beatriz Nunes", "Andr\xE9 Rocha", "Camila Alves", "Lucas Ferreira", "Juliana Melo", "Felipe Dias", "Renata Borges", "Paulo Vieira", "Clara Souza", "Mateus Alves", "Alice Freitas", "Gabriel Neri", "Bianca Ramos", "Thiago Reis", "Helena Prado", "Vitor Castro"];
  const orgs = ["Atlas Gest\xE3o", "Horizonte Servi\xE7os", "Norte Consultoria", "V\xE9rtice Im\xF3veis", "Prisma Marketing", "Aurora Digital", "Cobalto Log\xEDstica", "Vereda Educa\xE7\xE3o", "Solidez Gest\xE3o"];
  names.forEach((name, i) => add("contacts", "c" + i, { name, company: orgs[i % 9], email: "contato" + i + "@example.com", phone: "", segment: ["Servi\xE7os", "Tecnologia", "Consultoria"][i % 3], source: ["Indica\xE7\xE3o", "Site", "Prospec\xE7\xE3o"][i % 3], owner: "v" + (i % 6 + 1), notes: "Contato demonstrativo" }));
  const stages = ["Qualifica\xE7\xE3o", "Diagn\xF3stico", "Proposta", "Negocia\xE7\xE3o", "Conclu\xEDda"];
  names.slice(0, 15).forEach((name, i) => add("opportunities", "o" + i, { name: "Projeto " + orgs[i % 9], contact: "c" + i, owner: "v" + (i % 6 + 1), value: 12e3 + 3500 * (i % 8), stage: stages[i % 5], probability: [20, 40, 60, 80, 100][i % 5], due: iso(i + 2), notes: "Oportunidade demonstrativa" }));
  for (let i = 0; i < 12; i++) {
    let s = scenes[i % 6], t = timing_default[i % 6];
    add("meetings", "m" + i, { name: s.title + (i >= 6 ? " \xB7 revis\xE3o" : ""), contact: "c" + i % 6, owner: "v" + (i % 6 + 1), type: s.type, status: i < 6 ? "Conclu\xEDda" : "Agendada", date: iso(i < 6 ? -i - 1 : i - 5), time: "10:30", scene: i % 6, topic: s.topic, consent: true, segments: i < 6 ? t : [], summary: i < 6 ? s.lines[s.lines.length - 1][1] : "", shared: i === 0 });
  }
  for (let i = 0; i < 12; i++) add("tasks", "t" + i, { name: ["Enviar proposta comercial", "Confirmar demonstra\xE7\xE3o", "Retornar ao cliente", "Revisar integra\xE7\xE3o"][i % 4], owner: "v" + (i % 6 + 1), contact: "c" + i % 6, due: iso(i % 7 - 1), priority: i % 3 === 0 ? "Alta" : "M\xE9dia", status: ["Pendente", "Em andamento", "Conclu\xEDda"][i % 3], meeting: "m" + i % 6, source: "seed-" + i });
  const play = ["Venda de sistemas personalizados", "Planos por assinatura", "Consultoria empresarial", "Atendimento imobili\xE1rio", "Servi\xE7os de marketing", "Renova\xE7\xE3o de contratos", "Recupera\xE7\xE3o de oportunidades", "Qualifica\xE7\xE3o inicial"];
  play.forEach((name, i) => add("playbooks", "p" + i, { name, objective: "Qualificar necessidades e definir pr\xF3ximos passos", product: name, status: "Publicado", version: 1, steps: ["Apresenta\xE7\xE3o", "Necessidade", "Or\xE7amento", "Prazo", "Decisor", "Solu\xE7\xE3o", "Obje\xE7\xF5es", "Pr\xF3ximo passo"], weights: [10, 20, 15, 15, 15, 10, 15] }));
  const obj = [["Pre\xE7o", "Achei caro", "Investigue o valor esperado e os crit\xE9rios de compara\xE7\xE3o."], ["Prazo", "Preciso mais r\xE1pido", "Confirme a data limite e as prioridades."], ["Concorr\xEAncia", "Outro fornecedor", "Pergunte quais crit\xE9rios est\xE3o sendo comparados."], ["Aprova\xE7\xE3o", "Preciso falar com o s\xF3cio", "Identifique quem participa da decis\xE3o."], ["Confian\xE7a", "Tive uma experi\xEAncia ruim", "Explore o que aconteceu e apresente evid\xEAncias."], ["Or\xE7amento", "N\xE3o tenho or\xE7amento", "Investigue a faixa dispon\xEDvel e o momento de compra."]];
  obj.forEach(([name, phrase, advice], i) => add("objections", "b" + i, { name, phrase, advice, status: "Ativa", uses: 0 }));
  for (let i = 0; i < 6; i++) {
    add("evaluations", "e" + i, { name: "Avalia\xE7\xE3o \xB7 " + scenes[i].title, meeting: "m" + i, owner: "v" + (i + 1), scores: [8, 16, 10, 12, 11, 8, 12], status: "Revis\xE3o", notes: "Pontua\xE7\xE3o demonstrativa para revis\xE3o humana." });
    add("suggestions", "s" + i, { name: obj[i][2], meeting: "m" + i, topic: obj[i][0], status: "Pendente", owner: "v" + (i + 1) });
  }
  add("settings", "default", { name: companies[company], weights: [10, 20, 15, 15, 15, 10, 15], model: "Whisper local + regras contextuais", timezone: "America/Sao_Paulo" });
  return rows;
}

// infra/worker.mjs
var allowedFields = {
  contacts: ["name", "company", "email", "phone", "segment", "source", "owner", "notes"],
  opportunities: ["name", "contact", "owner", "value", "stage", "probability", "due", "notes"],
  meetings: ["name", "contact", "owner", "type", "status", "date", "time", "scene", "topic", "consent", "segments", "summary", "shared", "playbook", "transfer", "decisions", "corrected", "sharedWith"],
  tasks: ["name", "owner", "contact", "due", "priority", "status", "meeting", "source"],
  playbooks: ["name", "objective", "product", "status", "version", "steps", "weights"],
  objections: ["name", "phrase", "advice", "status", "uses"],
  evaluations: ["name", "meeting", "owner", "scores", "status", "notes"],
  suggestions: ["name", "meeting", "topic", "status", "owner", "latency", "evidence"],
  feedback: ["name", "meeting", "owner", "notes", "offset", "status"],
  teams: ["name", "leader"],
  users: ["name", "team", "role", "active"],
  settings: ["name", "weights", "model", "timezone"]
};
var writable = {
  admin: kinds,
  gestor: ["contacts", "opportunities", "meetings", "tasks", "playbooks", "objections", "evaluations", "suggestions", "feedback", "teams"],
  vendedor: ["contacts", "opportunities", "meetings", "tasks", "suggestions"],
  analista: ["evaluations", "feedback", "suggestions"],
  participante: []
};
var uuid = () => crypto.randomUUID();
var hash = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))).map((b) => b.toString(16).padStart(2, "0")).join("");
var json = (o, status = 200, origin = "") => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "access-control-allow-origin": origin, "vary": "Origin", "access-control-allow-methods": "GET,POST,PUT,DELETE,OPTIONS", "access-control-allow-headers": "authorization,content-type", "access-control-max-age": "86400" } });
var validOrigin = (o) => {
  try {
    let u = new URL(o);
    return ["https://vozera.netlify.app", "https://vozera-inteligencia-comercial.boundlessanchovy32.chatgpt.site"].includes(o) || u.protocol === "http:" && ["localhost", "127.0.0.1"].includes(u.hostname);
  } catch {
    return false;
  }
};
var fail = (m, s = 400) => {
  let e = new Error(m);
  e.status = s;
  throw e;
};
async function body(req) {
  let raw = await req.text();
  if (raw.length > 1e5) fail("Conte\xFAdo muito grande", 413);
  try {
    return JSON.parse(raw || "{}");
  } catch {
    fail("JSON inv\xE1lido");
  }
}
function tenant(s) {
  return s.workspace + ":" + s.company;
}
async function seedTenant(db, t, i) {
  let rows = seed(i);
  return db.prepare("INSERT OR IGNORE INTO records(tenant,kind,id,data,updated_at) SELECT ?,json_extract(value,'$.kind'),json_extract(value,'$.id'),json_extract(value,'$.data'),? FROM json_each(?)").bind(t, Date.now(), JSON.stringify(rows)).run();
}
function visible(r, s) {
  if (s.role === "participante") return r.kind === "meetings" && r.data.shared === true && (!s.user_id || Array.isArray(r.data.sharedWith) && r.data.sharedWith.includes(s.user_id));
  if (s.role === "vendedor" && ["contacts", "opportunities", "meetings", "tasks", "suggestions", "evaluations", "feedback"].includes(r.kind)) return r.data.owner === (s.user_id || "v1");
  return true;
}
async function audit(db, t, s, action, kind, id) {
  return db.prepare("INSERT INTO audit VALUES(?,?,?,?,?,?,?)").bind(uuid(), t, action, kind, id, s.role, Date.now());
}
var enc = new TextEncoder();
var hex = (a) => Array.from(new Uint8Array(a)).map((x) => x.toString(16).padStart(2, "0")).join("");
var unhex = (s) => Uint8Array.from(s.match(/.{2}/g) || [], (x) => parseInt(x, 16));
async function passwordKey(password, salt) {
  let k = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: unhex(salt), iterations: 1e5, hash: "SHA-256" }, k, 256));
}
async function makePassword(password) {
  let salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return salt + ":" + await passwordKey(password, salt);
}
async function verifyPassword(password, stored) {
  if (typeof stored !== "string" || !stored.includes(":")) return false;
  let [salt, expected] = stored.split(":"), actual = await passwordKey(password, salt), diff = actual.length ^ expected.length;
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ (expected.charCodeAt(i) || 0);
  return diff === 0;
}
function credentials(b) {
  let email = String(b.email || "").trim().toLowerCase(), password = String(b.password || "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 12 || password.length > 128) fail("Informe e-mail v\xE1lido e senha de 12 a 128 caracteres");
  return { email, password };
}
async function limit(db, key, max, seconds) {
  let now = Date.now(), bucket = await hash(key);
  let q = await db.prepare("INSERT INTO auth_limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=CASE WHEN expires_at<=? THEN 1 ELSE count+1 END,expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING count").bind(bucket, now + seconds * 1e3, now, now).first();
  if (q.count > max) fail("Muitas tentativas. Tente novamente mais tarde", 429);
}
async function realSession(db, u) {
  let token = uuid() + uuid(), th = await hash(token), now = Date.now();
  await db.batch([db.prepare("INSERT INTO sessions VALUES(?,?,?,?,?,?)").bind(th, u.workspace, u.role, u.company, now, now + 12 * 36e5), db.prepare("INSERT INTO session_identity VALUES(?,?)").bind(th, u.id)]);
  return { token, role: u.role, company: u.company };
}
async function companyNames(db, s) {
  if (!s.user_id) return companies;
  let r = await db.prepare("SELECT id,name FROM auth_companies WHERE workspace=? ORDER BY CAST(id AS INTEGER)").bind(s.workspace).all();
  return r.results.map((x) => s.role === "admin" || x.id === s.company ? x.name : null);
}
function cleanName(v) {
  let n = String(v || "").trim();
  if (!n || n.length > 120) fail("Informe um nome de at\xE9 120 caracteres");
  return n;
}
var worker_default = { async fetch(req, env) {
  const origin = req.headers.get("Origin") || "";
  if (!validOrigin(origin)) return json({ error: "Origem n\xE3o autorizada" }, 403);
  const reply = (o, s = 200) => json(o, s, origin);
  if (req.method === "OPTIONS") return reply({});
  try {
    const u = new URL(req.url), p = u.pathname.split("/").filter(Boolean), db = env.DB;
    if (p[0] === "health" && req.method === "GET") {
      await db.prepare("SELECT 1").first();
      return reply({ ok: true });
    }
    if (p[0] === "register" && req.method === "POST") {
      await limit(db, "register-global", 50, 86400);
      let b = await body(req), { email, password } = credentials(b), name = cleanName(b.name), company = cleanName(b.company);
      if (await db.prepare("SELECT id FROM auth_users WHERE email=?").bind(email).first()) fail("N\xE3o foi poss\xEDvel cadastrar este acesso", 409);
      let workspace = "real_" + uuid(), id = uuid(), pw = await makePassword(password), now = Date.now();
      await db.batch([
        db.prepare("INSERT INTO auth_users VALUES(?,?,?,?,?,?,?,1)").bind(id, workspace, email, pw, name, "admin", "0"),
        db.prepare("INSERT INTO auth_companies VALUES(?,?,?)").bind(workspace, "0", company),
        db.prepare("INSERT INTO records VALUES(?,?,?,?,?)").bind(workspace + ":0", "users", id, JSON.stringify({ name, role: "admin", active: true }), now),
        db.prepare("INSERT INTO records VALUES(?,?,?,?,?)").bind(workspace + ":0", "settings", "default", JSON.stringify({ name: company, timezone: "America/Sao_Paulo", model: "Whisper local + regras contextuais", weights: [10, 20, 15, 15, 15, 10, 15] }), now)
      ]);
      return reply(await realSession(db, { workspace, id, role: "admin", company: "0" }), 201);
    }
    if (p[0] === "login" && req.method === "POST") {
      let b = await body(req), email = String(b.email || "").trim().toLowerCase(), password = String(b.password || "");
      await limit(db, "login:" + email, 12, 900);
      if (password.length > 128 || email.length > 254) fail("Credenciais inv\xE1lidas", 401);
      let u2 = await db.prepare("SELECT * FROM auth_users WHERE email=? AND active=1").bind(email).first();
      if (!u2 || !await verifyPassword(password, u2.password_hash)) fail("Credenciais inv\xE1lidas", 401);
      return reply(await realSession(db, u2));
    }
    if (p[0] === "session" && req.method === "POST") {
      let day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      let q = await db.prepare("INSERT INTO quotas(day,count) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET count=count+1 WHERE count<50 RETURNING count").bind(day).first();
      if (!q) fail("Limite di\xE1rio de demonstra\xE7\xF5es atingido", 429);
      let token2 = uuid() + uuid(), workspace = uuid(), now = Date.now();
      await db.prepare("INSERT INTO sessions VALUES(?,?,?,?,?,?)").bind(await hash(token2), workspace, "gestor", "0", now, now + 30 * 24 * 36e5).run();
      for (let i = 0; i < 3; i++) await seedTenant(db, workspace + ":" + i, i);
      return reply({ token: token2, role: "gestor", company: "0", companies, roles }, 201);
    }
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
    if (!/^[a-f0-9-]{72}$/.test(token)) fail("Sess\xE3o inv\xE1lida", 401);
    let s = await db.prepare("SELECT * FROM sessions WHERE token_hash=? AND expires_at>?").bind(await hash(token), Date.now()).first();
    if (!s) fail("Sess\xE3o expirada", 401);
    let identity = await db.prepare("SELECT u.id,u.role,u.company,u.active FROM session_identity i JOIN auth_users u ON u.id=i.user_id WHERE i.token_hash=?").bind(s.token_hash).first();
    if (s.workspace.startsWith("real_") && !identity) fail("Sess\xE3o inv\xE1lida", 401);
    if (identity) {
      if (!identity.active || identity.role !== s.role) fail("Sess\xE3o inv\xE1lida", 401);
      s.user_id = identity.id;
    }
    let t = tenant(s);
    if (p[0] === "logout" && req.method === "POST") {
      await db.batch([db.prepare("DELETE FROM sessions WHERE token_hash=?").bind(s.token_hash), db.prepare("DELETE FROM session_identity WHERE token_hash=?").bind(s.token_hash)]);
      return reply({ ok: true });
    }
    if (p[0] === "admin" && (!s.user_id || s.role !== "admin")) fail("Permiss\xE3o insuficiente", 403);
    if (p[0] === "admin" && s.user_id && s.role === "admin") {
      if (p[1] === "companies" && req.method === "POST") {
        let b = await body(req), name = cleanName(b.name);
        let next = await db.prepare("SELECT COALESCE(MAX(CAST(id AS INTEGER)),-1)+1 AS n FROM auth_companies WHERE workspace=?").bind(s.workspace).first(), id = String(next.n);
        if (next.n >= 100) fail("Limite de empresas atingido", 409);
        await db.batch([
          db.prepare("INSERT INTO auth_companies VALUES(?,?,?)").bind(s.workspace, id, name),
          db.prepare("INSERT INTO records VALUES(?,?,?,?,?)").bind(s.workspace + ":" + id, "settings", "default", JSON.stringify({ name, timezone: "America/Sao_Paulo" }), Date.now()),
          db.prepare("INSERT INTO records VALUES(?,?,?,?,?)").bind(s.workspace + ":" + id, "users", s.user_id, JSON.stringify({ name: "Administrador", role: "admin", active: true }), Date.now())
        ]);
        return reply({ id }, 201);
      }
      if (p[1] === "users" && req.method === "GET") {
        let r = await db.prepare("SELECT id,name,email,role,company,active FROM auth_users WHERE workspace=? ORDER BY name").bind(s.workspace).all();
        return reply({ users: r.results });
      }
      if (p[1] === "users" && p[2] && req.method === "PUT") {
        let b = await body(req), u2 = await db.prepare("SELECT * FROM auth_users WHERE id=? AND workspace=?").bind(p[2], s.workspace).first();
        if (!u2) fail("Usu\xE1rio n\xE3o encontrado", 404);
        if (u2.id === s.user_id) fail("N\xE3o \xE9 poss\xEDvel desativar o pr\xF3prio acesso");
        if (typeof b.active !== "boolean") fail("Status inv\xE1lido");
        await db.batch([
          db.prepare("UPDATE auth_users SET active=? WHERE id=? AND workspace=?").bind(b.active ? 1 : 0, u2.id, s.workspace),
          db.prepare("DELETE FROM sessions WHERE token_hash IN (SELECT token_hash FROM session_identity WHERE user_id=?)").bind(u2.id),
          db.prepare("DELETE FROM session_identity WHERE user_id=?").bind(u2.id)
        ]);
        let old = await db.prepare("SELECT data FROM records WHERE tenant=? AND kind=? AND id=?").bind(s.workspace + ":" + u2.company, "users", u2.id).first();
        if (old) {
          let d = JSON.parse(old.data);
          d.active = b.active;
          await db.prepare("UPDATE records SET data=?,updated_at=? WHERE tenant=? AND kind=? AND id=?").bind(JSON.stringify(d), Date.now(), s.workspace + ":" + u2.company, "users", u2.id).run();
        }
        return reply({ ok: true });
      }
      if (p[1] === "users" && req.method === "POST") {
        let b = await body(req), { email, password } = credentials(b), name = cleanName(b.name), role = b.role, company = String(b.company);
        if (!roles.includes(role) || !await db.prepare("SELECT id FROM auth_companies WHERE workspace=? AND id=?").bind(s.workspace, company).first()) fail("Perfil ou empresa inv\xE1lidos");
        if (await db.prepare("SELECT id FROM auth_users WHERE email=?").bind(email).first()) fail("N\xE3o foi poss\xEDvel cadastrar este acesso", 409);
        let id = uuid(), pw = await makePassword(password);
        await db.batch([
          db.prepare("INSERT INTO auth_users VALUES(?,?,?,?,?,?,?,1)").bind(id, s.workspace, email, pw, name, role, company),
          db.prepare("INSERT INTO records VALUES(?,?,?,?,?)").bind(s.workspace + ":" + company, "users", id, JSON.stringify({ name, role, active: true }), Date.now())
        ]);
        return reply({ id }, 201);
      }
    }
    if (p[0] === "context" && req.method === "POST") {
      let b = await body(req);
      if (s.user_id) {
        let company = String(b.company), exists = await db.prepare("SELECT id FROM auth_companies WHERE workspace=? AND id=?").bind(s.workspace, company).first();
        if (b.role !== s.role || !exists || s.role !== "admin" && company !== s.company) fail("Permiss\xE3o insuficiente", 403);
      } else if (!roles.includes(b.role) || !["0", "1", "2"].includes(String(b.company))) fail("Contexto inv\xE1lido");
      await db.prepare("UPDATE sessions SET role=?,company=? WHERE token_hash=?").bind(b.role, String(b.company), s.token_hash).run();
      return reply({ role: b.role, company: String(b.company), companies: await companyNames(db, s), roles });
    }
    if (p[0] === "bootstrap" && req.method === "GET") {
      let result = await db.prepare("SELECT kind,id,data,updated_at FROM records WHERE tenant=? ORDER BY updated_at DESC LIMIT 1500").bind(t).all();
      let rows = result.results.map((r) => ({ ...r, data: JSON.parse(r.data) })).filter((r) => visible(r, s));
      let logs = s.role === "participante" ? [] : (await db.prepare("SELECT action,kind,record_id,role,created_at FROM audit WHERE tenant=? ORDER BY created_at DESC LIMIT 60").bind(t).all()).results;
      if (s.role === "participante") rows = rows.map((r) => {
        let d = r.data;
        return { ...r, data: {
          name: d.name,
          date: d.date,
          time: d.time,
          type: d.type,
          status: d.status,
          shared: true,
          consent: d.consent === true,
          summary: d.summary || "",
          decisions: d.decisions || "",
          decisionConfirmations: d.decisionConfirmations || [],
          ...Number.isInteger(d.scene) ? { scene: d.scene } : {}
        } };
      });
      return reply({ rows, logs, role: s.role, company: s.company, companies: await companyNames(db, s), roles, authenticated: !!s.user_id, userId: s.user_id || "v1" });
    }
    if (p[0] === "shared" && p[1] === "meetings" && p[3] === "confirm" && req.method === "POST") {
      if (s.role !== "participante") fail("Permiss\xE3o insuficiente", 403);
      let id = p[2], row = await db.prepare("SELECT data FROM records WHERE tenant=? AND kind=? AND id=?").bind(t, "meetings", id).first();
      if (!row) fail("Registro n\xE3o encontrado", 404);
      let d = JSON.parse(row.data);
      if (!visible({ kind: "meetings", data: d }, s) || d.shared !== true) fail("Permiss\xE3o insuficiente", 403);
      let b = await body(req), lines = String(d.decisions || "").split("\n").map((x) => x.trim()).filter(Boolean);
      if (!Number.isInteger(b.index) || b.index < 0 || b.index >= lines.length) fail("Decis\xE3o inv\xE1lida");
      d.decisionConfirmations = [.../* @__PURE__ */ new Set([...d.decisionConfirmations || [], b.index])];
      await db.batch([db.prepare("UPDATE records SET data=?,updated_at=? WHERE tenant=? AND kind=? AND id=?").bind(JSON.stringify(d), Date.now(), t, "meetings", id), await audit(db, t, s, "confirmar", "meetings", id)]);
      return reply({ ok: true });
    }
    if (p[0] === "reset" && req.method === "POST") {
      if (s.user_id) fail("Restaura\xE7\xE3o dispon\xEDvel apenas na demonstra\xE7\xE3o", 403);
      if (s.role !== "admin" && s.role !== "gestor") fail("Permiss\xE3o insuficiente", 403);
      for (let i = 0; i < 3; i++) {
        let ti = s.workspace + ":" + i;
        await db.batch([db.prepare("DELETE FROM records WHERE tenant=?").bind(ti), db.prepare("DELETE FROM audit WHERE tenant=?").bind(ti)]);
        await seedTenant(db, ti, i);
      }
      return reply({ ok: true });
    }
    if (p[0] === "records") {
      let kind = p[1], id = p[2];
      if (s.user_id && kind === "users") fail("Use a administra\xE7\xE3o de acessos", 403);
      if (!kinds.includes(kind) || !writable[s.role].includes(kind)) fail("Permiss\xE3o insuficiente", 403);
      if (id && !/^[a-zA-Z0-9_-]{1,100}$/.test(id)) fail("Identificador inv\xE1lido");
      let old = id ? await db.prepare("SELECT data FROM records WHERE tenant=? AND kind=? AND id=?").bind(t, kind, id).first() : null;
      if (old && !visible({ kind, data: JSON.parse(old.data) }, s)) fail("Permiss\xE3o insuficiente", 403);
      if (req.method === "DELETE" && id) {
        if (!old) fail("Registro n\xE3o encontrado", 404);
        await db.batch([db.prepare("DELETE FROM records WHERE tenant=? AND kind=? AND id=?").bind(t, kind, id), await audit(db, t, s, "excluir", kind, id)]);
        return reply({ ok: true });
      }
      if (req.method === "POST" && !id || req.method === "PUT" && id) {
        if (req.method === "PUT" && !old) fail("Registro n\xE3o encontrado", 404);
        let b = await body(req), data = {};
        for (let k of allowedFields[kind]) if (b[k] !== void 0) {
          let v = b[k];
          if (typeof v === "string") v = v.slice(0, 12e3);
          if (typeof v === "number" && !Number.isFinite(v)) fail("N\xFAmero inv\xE1lido");
          data[k] = v;
        }
        if (typeof data.name !== "string" || !data.name.trim()) fail("Informe o nome");
        if (data.value !== void 0 && (!Number.isFinite(Number(data.value)) || Number(data.value) < 0)) fail("Valor inv\xE1lido");
        if (data.probability !== void 0 && (!Number.isFinite(Number(data.probability)) || Number(data.probability) < 0 || Number(data.probability) > 100)) fail("Probabilidade inv\xE1lida");
        if (data.sharedWith !== void 0 && (!Array.isArray(data.sharedWith) || data.sharedWith.length > 100 || data.sharedWith.some((x) => typeof x !== "string"))) fail("Participantes inv\xE1lidos");
        if (data.segments !== void 0 && (!Array.isArray(data.segments) || data.segments.length > 1e3)) fail("Transcri\xE7\xE3o inv\xE1lida");
        if (data.scores !== void 0 && (!Array.isArray(data.scores) || data.scores.length !== 7 || data.scores.some((n) => !Number.isFinite(Number(n)) || Number(n) < 0) || data.scores.reduce((a, n) => a + Number(n), 0) > 100)) fail("Pontua\xE7\xE3o inv\xE1lida");
        if (req.method === "POST" && !(kind === "tasks" && data.source)) {
          let count = await db.prepare("SELECT COUNT(*) AS n FROM records WHERE tenant=? AND kind=?").bind(t, kind).first();
          if (count.n >= 400) fail("Limite de registros deste m\xF3dulo atingido", 409);
        }
        if (kind === "meetings" && old) {
          let previous = JSON.parse(old.data);
          if (previous.decisions === data.decisions && previous.decisionConfirmations) data.decisionConfirmations = previous.decisionConfirmations;
        }
        if (s.role === "vendedor") {
          data.owner = s.user_id || "v1";
        }
        if (kind === "meetings" && data.status === "Em andamento" && data.consent !== true) fail("Consentimento obrigat\xF3rio");
        if (req.method === "POST" && kind === "tasks" && data.source) {
          id = "task_" + String(data.source).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 85);
        }
        id = id || uuid();
        let now = Date.now();
        if (req.method === "POST" && kind === "tasks" && data.source) {
          await db.prepare("INSERT OR IGNORE INTO records VALUES(?,?,?,?,?)").bind(t, kind, id, JSON.stringify(data), now).run();
        } else {
          await db.batch([db.prepare("INSERT INTO records VALUES(?,?,?,?,?) ON CONFLICT(tenant,kind,id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at").bind(t, kind, id, JSON.stringify(data), now), await audit(db, t, s, req.method === "POST" ? "criar" : "editar", kind, id)]);
        }
        return reply({ id, data });
      }
    }
    fail("Rota n\xE3o encontrada", 404);
  } catch (e) {
    return reply({ error: e.status ? e.message : "Falha ao processar a solicita\xE7\xE3o" }, e.status || 500);
  }
} };
export {
  worker_default as default
};
