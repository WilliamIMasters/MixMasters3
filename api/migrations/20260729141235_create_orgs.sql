CREATE TABLE orgs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    org_type text NOT NULL CHECK (org_type IN ('standard', 'system')),
    created_by uuid REFERENCES users(id) ON DELETE SET NULL,
    invite_code text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- CLAUDE.md: "Exactly one system org exists" -- enforced as a DB-level invariant.
CREATE UNIQUE INDEX orgs_single_system_org ON orgs (org_type) WHERE org_type = 'system';
