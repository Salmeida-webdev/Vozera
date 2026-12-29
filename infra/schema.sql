CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, workspace TEXT NOT NULL, role TEXT NOT NULL, company TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS records (tenant TEXT NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY(tenant,kind,id));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS records_tenant_kind ON records(tenant,kind,updated_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS audit (id TEXT PRIMARY KEY, tenant TEXT NOT NULL, action TEXT NOT NULL, kind TEXT NOT NULL, record_id TEXT NOT NULL, role TEXT NOT NULL, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS audit_tenant ON audit(tenant,created_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS quotas (day TEXT PRIMARY KEY, count INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS auth_users (id TEXT PRIMARY KEY, workspace TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL, company TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS auth_users_workspace ON auth_users(workspace,company);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS auth_companies (workspace TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, PRIMARY KEY(workspace,id));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS session_identity (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS auth_limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires_at INTEGER NOT NULL);
