ALTER TABLE orgs ADD COLUMN owner_id uuid REFERENCES users(id) ON DELETE RESTRICT;

-- Backfill: the creator of every existing standard org becomes its initial
-- owner. System orgs are seeder-managed and never have members, so they stay
-- ownerless (see the CHECK constraint below).
UPDATE orgs SET owner_id = created_by WHERE org_type = 'standard';

-- Every standard org must always have exactly one owner; the system org must
-- never have one. `db::orgs::transfer_owner` is the only place `owner_id`
-- changes after creation -- see docs/orgs-ui-design.md §3.2.
ALTER TABLE orgs ADD CONSTRAINT orgs_owner_id_matches_org_type CHECK (
    (org_type = 'standard' AND owner_id IS NOT NULL)
    OR (org_type = 'system' AND owner_id IS NULL)
);
