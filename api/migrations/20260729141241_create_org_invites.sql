CREATE TABLE org_invites (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id uuid NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
    invited_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    invited_by uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status text NOT NULL CHECK (status IN ('pending', 'accepted', 'declined')) DEFAULT 'pending',
    created_at timestamptz NOT NULL DEFAULT now(),
    responded_at timestamptz
);

CREATE INDEX org_invites_invited_user_id_idx ON org_invites (invited_user_id);

-- A user can't be double-invited to the same org while a prior invite is
-- still unresolved (see docs/orgs-ui-design.md §2.3/§2.4).
CREATE UNIQUE INDEX org_invites_one_pending_per_org_user
    ON org_invites (org_id, invited_user_id)
    WHERE status = 'pending';
