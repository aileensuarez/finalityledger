CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE TABLE chains (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 slug text UNIQUE NOT NULL, name text NOT NULL, symbol text NOT NULL,
 summary text NOT NULL, parameters jsonb NOT NULL,
 finality_model text GENERATED ALWAYS AS (parameters->>'model') STORED,
 block_seconds numeric GENERATED ALWAYS AS ((parameters->>'blockSeconds')::numeric) STORED,
 reviewed_on date NOT NULL, source_url text NOT NULL,
 CHECK (finality_model IN ('pow','checkpoint','optimistic')),
 CHECK (block_seconds > 0), CHECK (jsonb_typeof(parameters)='object')
);
CREATE INDEX chains_model_cursor ON chains(finality_model,id);
CREATE TABLE settlement_profiles (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 chain_id bigint NOT NULL REFERENCES chains(id), slug text NOT NULL, title text NOT NULL,
 summary text NOT NULL, notes text NOT NULL, assumptions jsonb NOT NULL,
 risk_tier text GENERATED ALWAYS AS (assumptions->>'riskTier') STORED,
 duration_seconds numeric GENERATED ALWAYS AS ((assumptions->>'durationSeconds')::numeric) STORED,
 UNIQUE(chain_id,slug), CHECK(risk_tier IN ('exploratory','balanced','cautious')),
 CHECK(duration_seconds >= 0), CHECK(jsonb_typeof(assumptions->'stages')='array')
);
CREATE INDEX profiles_chain_cursor ON settlement_profiles(chain_id,id);
CREATE INDEX profiles_risk_duration ON settlement_profiles(risk_tier,duration_seconds,id);
CREATE TABLE confirmation_tiers (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 chain_id bigint NOT NULL REFERENCES chains(id), risk_level text NOT NULL,
 confirmations int4range NOT NULL, label text NOT NULL, notes text NOT NULL,
 CHECK(risk_level IN ('exploratory','balanced','cautious')),
 CHECK(NOT isempty(confirmations) AND lower(confirmations)>=0 AND NOT lower_inf(confirmations)),
 EXCLUDE USING gist (chain_id WITH =, risk_level WITH =, confirmations WITH &&)
);
CREATE TABLE policy_rules (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, chain_id bigint NOT NULL REFERENCES chains(id),
 use_case text NOT NULL CHECK(use_case IN ('payment','exchange','treasury')),
 minimum_value numeric NOT NULL CHECK(minimum_value>=0), maximum_value numeric NOT NULL,
 confirmations integer NOT NULL CHECK(confirmations>=1), checkpoint text NOT NULL, rationale text NOT NULL,
 CHECK(maximum_value>minimum_value), UNIQUE(chain_id,use_case,minimum_value)
);
CREATE TABLE simulation_runs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), profile_id bigint NOT NULL REFERENCES settlement_profiles(id),
 state text NOT NULL CHECK(state IN ('completed','failed')), input jsonb NOT NULL, result jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX runs_cursor ON simulation_runs(created_at DESC,id DESC);
CREATE INDEX rules_chain_case ON policy_rules(chain_id,use_case,minimum_value);
