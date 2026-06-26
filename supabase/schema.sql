-- HT Compass PostgreSQL/Supabase-compatible schema.
-- All medical, clinic, pricing, and review records should keep source labels and confidence fields.

create extension if not exists "pgcrypto";

create type data_source as enum ('Sample data', 'Needs verification', 'Admin verified', 'Google Places synced', 'User submitted');
create type data_confidence as enum ('High', 'Medium', 'Low');
create type analysis_status as enum ('queued', 'processing', 'completed', 'failed');

create table public.users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  email text unique not null,
  role text not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  name text,
  age integer,
  gender text,
  country text,
  state text,
  city text,
  hair_loss_duration text,
  family_history text,
  current_concern text,
  current_medications text[],
  previous_hair_transplant boolean default false,
  previous_prp_gfc boolean default false,
  smoking_alcohol_status text,
  medical_conditions text,
  allergies text,
  budget_range text,
  preferred_city_country text,
  planned_treatment_timeline text,
  doctor_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.uploaded_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  guest_session_id text,
  view_type text not null,
  storage_bucket text,
  storage_path text,
  original_file_name text,
  mime_type text,
  file_size_bytes bigint,
  is_temporary boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.photo_analysis_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  guest_session_id text,
  provider text not null default 'demo',
  status analysis_status not null default 'queued',
  request_payload jsonb not null default '{}'::jsonb,
  error_message text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table public.image_quality_scores (
  id uuid primary key default gen_random_uuid(),
  uploaded_photo_id uuid references public.uploaded_photos(id) on delete cascade,
  lighting_score numeric,
  angle_score numeric,
  blur_score numeric,
  scalp_visibility_score numeric,
  is_wet_or_oily boolean,
  missing_required_view boolean default false,
  retake_recommended boolean default false,
  created_at timestamptz not null default now()
);

create table public.photo_analysis_results (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.photo_analysis_jobs(id) on delete cascade,
  likely_stage text,
  diffuse_thinning_possible boolean default false,
  affected_zones text[],
  suggested_graft_low integer,
  suggested_graft_high integer,
  area_graft_split jsonb not null default '[]'::jsonb,
  donor_quality_confidence data_confidence not null default 'Low',
  session_requirement text,
  risk_flags text[],
  confidence_level data_confidence not null default 'Low',
  disclaimer text not null,
  created_at timestamptz not null default now()
);

create table public.assessment_versions (
  id uuid primary key default gen_random_uuid(),
  version text not null,
  engine_name text not null,
  change_log text,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  guest_session_id text,
  analysis_result_id uuid references public.photo_analysis_results(id) on delete set null,
  assessment_version_id uuid references public.assessment_versions(id) on delete set null,
  inputs jsonb not null default '{}'::jsonb,
  likely_stage text,
  confidence_level data_confidence not null default 'Low',
  disclaimer text not null,
  created_at timestamptz not null default now()
);

create table public.graft_estimates (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid references public.assessments(id) on delete cascade,
  total_low integer,
  total_practical integer,
  total_high integer,
  density_plan jsonb not null default '{}'::jsonb,
  area_split jsonb not null default '[]'::jsonb,
  donor_safety_warning text,
  one_or_two_session_suggestion text,
  doctor_questions text[],
  disclaimer text not null,
  created_at timestamptz not null default now()
);

create table public.ht_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  assessment_id uuid references public.assessments(id) on delete set null,
  graft_estimate_id uuid references public.graft_estimates(id) on delete set null,
  plan_summary jsonb not null default '{}'::jsonb,
  suggested_city_filters text[],
  suggested_clinic_filters text[],
  pre_op_checklist jsonb not null default '[]'::jsonb,
  post_op_timeline jsonb not null default '[]'::jsonb,
  medication_plan jsonb not null default '[]'::jsonb,
  report_storage_path text,
  disclaimer text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clinics (
  id uuid primary key default gen_random_uuid(),
  clinic_name text not null,
  brand_name text,
  website text,
  phone text,
  email text,
  verification_status data_source not null default 'Needs verification',
  data_confidence data_confidence not null default 'Low',
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clinic_locations (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade,
  branch_name text,
  city text,
  state text,
  country text,
  address text,
  google_place_id text unique,
  google_maps_url text,
  opening_hours jsonb,
  photos jsonb,
  last_synced_at timestamptz,
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  doctor_name text not null,
  qualification text,
  years_experience text,
  techniques text[],
  surgeon_involvement text,
  reputation_indicators text,
  before_after_availability text,
  website_url text,
  social_links jsonb,
  verification_status data_source not null default 'Needs verification',
  data_confidence data_confidence not null default 'Low',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clinic_doctors (
  clinic_id uuid references public.clinics(id) on delete cascade,
  doctor_id uuid references public.doctors(id) on delete cascade,
  location_id uuid references public.clinic_locations(id) on delete cascade,
  role text,
  primary key (clinic_id, doctor_id, location_id)
);

create table public.clinic_reviews (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade,
  location_id uuid references public.clinic_locations(id) on delete cascade,
  source text not null,
  rating numeric,
  review_count integer,
  source_url text,
  last_synced_at timestamptz,
  data_confidence data_confidence not null default 'Low',
  created_at timestamptz not null default now()
);

create table public.clinic_prices (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete cascade,
  location_id uuid references public.clinic_locations(id) on delete cascade,
  procedure_type text,
  price_per_graft_low numeric,
  price_per_graft_high numeric,
  package_price_low numeric,
  package_price_high numeric,
  consultation_fee numeric,
  doctor_involvement text,
  prp_gfc_supported boolean default false,
  emi_available boolean default false,
  source_label data_source not null default 'Needs verification',
  data_confidence data_confidence not null default 'Low',
  last_verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.clinic_shortlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  clinic_id uuid references public.clinics(id) on delete cascade,
  location_id uuid references public.clinic_locations(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);

create table public.clinic_comparisons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  clinic_ids uuid[] not null,
  comparison_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.user_submitted_clinics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  clinic_name text not null,
  city text,
  country text,
  website text,
  phone text,
  submitter_notes text,
  review_status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  medicine_name text not null,
  dose text,
  frequency text,
  start_date date,
  stop_date date,
  doctor_instruction text not null,
  reminder jsonb,
  side_effects text,
  notes text,
  created_at timestamptz not null default now()
);

create table public.medication_logs (
  id uuid primary key default gen_random_uuid(),
  medication_id uuid references public.medications(id) on delete cascade,
  taken_at timestamptz,
  status text,
  side_effects text,
  notes text,
  created_at timestamptz not null default now()
);

create table public.recovery_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  ht_plan_id uuid references public.ht_plans(id) on delete set null,
  surgery_date date,
  timeline jsonb not null default '[]'::jsonb,
  clinic_contact jsonb,
  created_at timestamptz not null default now()
);

create table public.recovery_daily_logs (
  id uuid primary key default gen_random_uuid(),
  recovery_plan_id uuid references public.recovery_plans(id) on delete cascade,
  log_date date not null,
  pain_score integer,
  swelling_score integer,
  redness_score integer,
  itching boolean default false,
  scabs boolean default false,
  shedding boolean default false,
  wash_done boolean default false,
  medicines_taken boolean default false,
  photo_uploaded boolean default false,
  alert_symptoms text[],
  notes text,
  created_at timestamptz not null default now()
);

create table public.education_articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text,
  body_md text,
  medical_reviewer text,
  status text not null default 'draft',
  disclaimer text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.baldness_stage_library (
  id uuid primary key default gen_random_uuid(),
  stage_name text not null,
  scale text not null,
  description text,
  typical_affected_areas text[],
  common_graft_range text,
  ht_suitability text,
  medication_only_possibility text,
  treatment_strategy text,
  realistic_expectations text,
  donor_limitation_warning text,
  illustration_storage_path text,
  disclaimer text not null,
  created_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text,
  sort_order integer default 0,
  created_at timestamptz not null default now()
);

create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references public.users(id) on delete set null,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  before_snapshot jsonb,
  after_snapshot jsonb,
  created_at timestamptz not null default now()
);

create table public.api_sync_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  country text,
  city text,
  keyword text,
  request_payload jsonb not null default '{}'::jsonb,
  response_summary jsonb not null default '{}'::jsonb,
  status text not null,
  error_message text,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index profiles_user_id_idx on public.profiles(user_id);
create index uploaded_photos_user_id_idx on public.uploaded_photos(user_id);
create index clinics_brand_idx on public.clinics(brand_name);
create index clinic_locations_city_country_idx on public.clinic_locations(city, country);
create index doctors_name_idx on public.doctors(doctor_name);
create index recovery_daily_logs_plan_date_idx on public.recovery_daily_logs(recovery_plan_id, log_date);
