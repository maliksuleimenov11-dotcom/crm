export interface Contact {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  avatar: string | null;
  description: string | null;
  status: string;
  responsible_id: string | null;
  company_id: string | null;
  custom_fields: string | null;
  tags: string | null;
  pipeline_id: string | null;
  stage_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  name: string;
  domain: string | null;
  description: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export interface Pipeline {
  id: string;
  name: string;
  description: string | null;
  color: string;
  sort_order: number;
  is_main: number;
  created_at: string;
  updated_at: string;
}

export interface Stage {
  id: string;
  pipeline_id: string;
  title: string;
  color: string;
  sort_order: number;
  is_default: number;
  created_at: string;
  updated_at: string;
}

export interface Deal {
  id: string;
  title: string;
  pipeline_id: string | null;
  stage_id: string | null;
  contact_id: string | null;
  company_id: string | null;
  amount: number | null;
  currency: string;
  probability: number;
  status: string;
  description: string | null;
  expected_close_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CallLog {
  id: string;
  contact_id: string | null;
  direction: string;
  phone: string;
  duration: number | null;
  date: string;
  result: string | null;
  description: string | null;
  recording_url: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  type: string;
  status: string;
  due_date: string | null;
  completed_at: string | null;
  contact_id: string | null;
  company_id: string | null;
  deal_id: string | null;
  responsible_id: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: string;
  created_at: string;
}
