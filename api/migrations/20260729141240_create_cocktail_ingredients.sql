CREATE TABLE cocktail_ingredients (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    cocktail_id uuid NOT NULL REFERENCES cocktails(id) ON DELETE CASCADE,
    ingredient_id uuid NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
    qty numeric NOT NULL,
    unit text NOT NULL,
    order_index int NOT NULL,
    notes text
);

CREATE INDEX cocktail_ingredients_cocktail_id_idx ON cocktail_ingredients (cocktail_id);
CREATE INDEX cocktail_ingredients_ingredient_id_idx ON cocktail_ingredients (ingredient_id);
