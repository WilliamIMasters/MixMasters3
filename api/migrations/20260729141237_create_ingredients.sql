CREATE TABLE ingredients (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    parent_id uuid REFERENCES ingredients(id) ON DELETE RESTRICT,
    category text NOT NULL,
    description text
);

CREATE INDEX ingredients_parent_id_idx ON ingredients (parent_id);
