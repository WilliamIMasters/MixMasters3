CREATE TABLE cocktails (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    method text,
    glassware text,
    ice text,
    garnish text,
    prep_notes text,
    tags text[] NOT NULL DEFAULT '{}',
    owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
    org_id uuid REFERENCES orgs(id) ON DELETE CASCADE,
    collection_id uuid REFERENCES collections(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT cocktails_owner_xor_org CHECK (
        (owner_id IS NOT NULL AND org_id IS NULL) OR
        (owner_id IS NULL AND org_id IS NOT NULL)
    )
);

CREATE INDEX cocktails_owner_id_idx ON cocktails (owner_id);
CREATE INDEX cocktails_org_id_idx ON cocktails (org_id);
CREATE INDEX cocktails_collection_id_idx ON cocktails (collection_id);
