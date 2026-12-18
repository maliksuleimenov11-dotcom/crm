-- CRM Schema for Turso (libSQL / SQLite compatible)

-- Contacts
CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  avatar TEXT,
  description TEXT,
  status TEXT DEFAULT 'new',
  responsible_id TEXT,
  company_id TEXT,
  custom_fields TEXT,
  tags TEXT,
  pipeline_id TEXT,
  stage_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_contacts_company ON contacts(company_id);
CREATE INDEX IF NOT EXISTS idx_contacts_status ON contacts(status);
CREATE INDEX IF NOT EXISTS idx_contacts_name ON contacts(name);

-- Companies
CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  domain TEXT,
  description TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_companies_name ON companies(name);

-- Pipelines
CREATE TABLE IF NOT EXISTS pipelines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#1890ff',
  sort_order INTEGER DEFAULT 0,
  is_main INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pipelines_sort ON pipelines(sort_order);

-- Stages (kanban columns for each pipeline)
CREATE TABLE IF NOT EXISTS stages (
  id TEXT PRIMARY KEY,
  pipeline_id TEXT NOT NULL REFERENCES pipelines(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  color TEXT DEFAULT '#1890ff',
  sort_order INTEGER DEFAULT 0,
  is_default INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_stages_pipeline ON stages(pipeline_id);

-- Deals
CREATE TABLE IF NOT EXISTS deals (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  pipeline_id TEXT REFERENCES pipelines(id) ON DELETE SET NULL,
  stage_id TEXT REFERENCES stages(id) ON DELETE SET NULL,
  contact_id TEXT REFERENCES contacts(id) ON DELETE SET NULL,
  company_id TEXT REFERENCES companies(id) ON DELETE SET NULL,
  amount REAL,
  currency TEXT DEFAULT 'RUB',
  probability INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active',
  description TEXT,
  expected_close_date TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_deals_pipeline ON deals(pipeline_id);
CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(stage_id);
CREATE INDEX IF NOT EXISTS idx_deals_contact ON deals(contact_id);
CREATE INDEX IF NOT EXISTS idx_deals_status ON deals(status);

-- Call Logs
CREATE TABLE IF NOT EXISTS calls (
  id TEXT PRIMARY KEY,
  contact_id TEXT REFERENCES contacts(id) ON DELETE SET NULL,
  direction TEXT NOT NULL, -- 'incoming' | 'outgoing' | 'missed'
  phone TEXT NOT NULL,
  duration INTEGER DEFAULT 0,
  date DATETIME NOT NULL,
  result TEXT,
  description TEXT,
  recording_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_calls_contact ON calls(contact_id);
CREATE INDEX IF NOT EXISTS idx_calls_date ON calls(date);

-- Users (responsible persons)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  avatar TEXT,
  role TEXT DEFAULT 'manager',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tasks / Activities
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT DEFAULT 'task', -- 'task' | 'call' | 'meeting' | 'email'
  status TEXT DEFAULT 'pending', -- 'pending' | 'completed' | 'overdue'
  due_date DATETIME,
  completed_at DATETIME,
  contact_id TEXT REFERENCES contacts(id) ON DELETE SET NULL,
  company_id TEXT REFERENCES companies(id) ON DELETE SET NULL,
  deal_id TEXT REFERENCES deals(id) ON DELETE SET NULL,
  responsible_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tasks_due ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);

-- Notes
CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  entity_type TEXT NOT NULL, -- 'contact' | 'company' | 'deal'
  entity_id TEXT NOT NULL,
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notes_entity ON notes(entity_type, entity_id);

-- Seed default pipeline and stages
INSERT OR IGNORE INTO pipelines (id, name, description, color, sort_order, is_main)
VALUES ('pipeline_main', 'Основная воронка', 'Основная воронка продаж', '#1890ff', 0, 1);

INSERT OR IGNORE INTO stages (id, pipeline_id, title, color, sort_order, is_default)
VALUES 
  ('stage_new', 'pipeline_main', 'Первичный контакт', '#faad14', 0, 1),
  ('stage_qualified', 'pipeline_main', 'Квалификация', '#1890ff', 1, 0),
  ('stage_proposal', 'pipeline_main', 'Предложение', '#722ed1', 2, 0),
  ('stage_negotiation', 'pipeline_main', 'Переговоры', '#eb2f96', 3, 0),
  ('stage_won', 'pipeline_main', 'Успешно', '#52c41a', 4, 0),
  ('stage_lost', 'pipeline_main', 'Потеряно', '#ff4d4f', 5, 0);

-- Seed default user
INSERT OR IGNORE INTO users (id, name, email, role)
VALUES ('user_admin', 'Администратор', 'admin@crm.local', 'admin');
