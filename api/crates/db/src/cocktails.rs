use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use uuid::Uuid;

use crate::error::DbError;
use crate::DbPool;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Cocktail {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub method: Option<String>,
    pub glassware: Option<String>,
    pub ice: Option<String>,
    pub garnish: Option<String>,
    pub prep_notes: Option<String>,
    pub tags: Vec<String>,
    pub owner_id: Option<Uuid>,
    pub org_id: Option<Uuid>,
    pub collection_id: Option<Uuid>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub is_classic: bool,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct CocktailIngredient {
    pub id: Uuid,
    pub cocktail_id: Uuid,
    pub ingredient_id: Uuid,
    pub qty: Decimal,
    pub unit: String,
    pub order_index: i32,
    pub notes: Option<String>,
}

#[derive(Debug, Clone)]
pub struct NewIngredientLine {
    pub ingredient_id: Uuid,
    pub qty: Decimal,
    pub unit: String,
    pub order_index: i32,
    pub notes: Option<String>,
}

#[derive(Debug, Clone, Default)]
pub struct CocktailFields {
    pub name: String,
    pub description: Option<String>,
    pub method: Option<String>,
    pub glassware: Option<String>,
    pub ice: Option<String>,
    pub garnish: Option<String>,
    pub prep_notes: Option<String>,
    pub tags: Vec<String>,
    pub owner_id: Option<Uuid>,
    pub org_id: Option<Uuid>,
    pub collection_id: Option<Uuid>,
}

fn map_ingredient_fk_violation(e: sqlx::Error) -> DbError {
    match &e {
        sqlx::Error::Database(db_err)
            if db_err.constraint() == Some("cocktail_ingredients_ingredient_id_fkey") =>
        {
            DbError::Validation("unknown ingredient_id".into())
        }
        _ => DbError::Sqlx(e),
    }
}

async fn insert_ingredients(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    cocktail_id: Uuid,
    ingredients: &[NewIngredientLine],
) -> Result<Vec<CocktailIngredient>, DbError> {
    let mut rows = Vec::with_capacity(ingredients.len());
    for line in ingredients {
        let row = sqlx::query_as!(
            CocktailIngredient,
            r#"
            INSERT INTO cocktail_ingredients (cocktail_id, ingredient_id, qty, unit, order_index, notes)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, cocktail_id, ingredient_id, qty, unit, order_index, notes
            "#,
            cocktail_id,
            line.ingredient_id,
            line.qty,
            line.unit,
            line.order_index,
            line.notes,
        )
        .fetch_one(&mut **tx)
        .await
        .map_err(map_ingredient_fk_violation)?;
        rows.push(row);
    }
    Ok(rows)
}

pub async fn create(
    pool: &DbPool,
    fields: &CocktailFields,
    ingredients: &[NewIngredientLine],
) -> Result<(Cocktail, Vec<CocktailIngredient>), DbError> {
    let mut tx = pool.begin().await.map_err(DbError::Sqlx)?;

    let cocktail = sqlx::query_as!(
        Cocktail,
        r#"
        INSERT INTO cocktails (name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at,
          COALESCE((SELECT o.org_type = 'system' FROM orgs o WHERE o.id = cocktails.org_id), false) AS "is_classic!"
        "#,
        fields.name,
        fields.description,
        fields.method,
        fields.glassware,
        fields.ice,
        fields.garnish,
        fields.prep_notes,
        &fields.tags,
        fields.owner_id,
        fields.org_id,
        fields.collection_id,
    )
    .fetch_one(&mut *tx)
    .await
    .map_err(DbError::Sqlx)?;

    let rows = insert_ingredients(&mut tx, cocktail.id, ingredients).await?;

    tx.commit().await.map_err(DbError::Sqlx)?;
    Ok((cocktail, rows))
}

pub async fn find_by_id(pool: &DbPool, id: Uuid) -> Result<Option<Cocktail>, DbError> {
    sqlx::query_as!(
        Cocktail,
        r#"
        SELECT id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at,
          COALESCE((SELECT o.org_type = 'system' FROM orgs o WHERE o.id = cocktails.org_id), false) AS "is_classic!"
        FROM cocktails WHERE id = $1
        "#,
        id,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)
}

/// Seeder-only natural-key lookup: finds a cocktail by (org_id, name), used
/// to decide whether to insert or update a classic spec on each seeder run.
pub async fn find_by_org_and_name(
    pool: &DbPool,
    org_id: Uuid,
    name: &str,
) -> Result<Option<Cocktail>, DbError> {
    sqlx::query_as!(
        Cocktail,
        r#"
        SELECT id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at,
          COALESCE((SELECT o.org_type = 'system' FROM orgs o WHERE o.id = cocktails.org_id), false) AS "is_classic!"
        FROM cocktails WHERE org_id = $1 AND name = $2
        "#,
        org_id,
        name,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn list_ingredients(
    pool: &DbPool,
    cocktail_id: Uuid,
) -> Result<Vec<CocktailIngredient>, DbError> {
    sqlx::query_as!(
        CocktailIngredient,
        r#"
        SELECT id, cocktail_id, ingredient_id, qty, unit, order_index, notes
        FROM cocktail_ingredients WHERE cocktail_id = $1
        ORDER BY order_index
        "#,
        cocktail_id,
    )
    .fetch_all(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn update(
    pool: &DbPool,
    id: Uuid,
    fields: &CocktailFields,
    ingredients: Option<&[NewIngredientLine]>,
) -> Result<(Cocktail, Vec<CocktailIngredient>), DbError> {
    let mut tx = pool.begin().await.map_err(DbError::Sqlx)?;

    let cocktail = sqlx::query_as!(
        Cocktail,
        r#"
        UPDATE cocktails SET
            name = $2, description = $3, method = $4, glassware = $5, ice = $6,
            garnish = $7, prep_notes = $8, tags = $9, collection_id = $10, updated_at = now()
        WHERE id = $1
        RETURNING id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at,
          COALESCE((SELECT o.org_type = 'system' FROM orgs o WHERE o.id = cocktails.org_id), false) AS "is_classic!"
        "#,
        id,
        fields.name,
        fields.description,
        fields.method,
        fields.glassware,
        fields.ice,
        fields.garnish,
        fields.prep_notes,
        &fields.tags,
        fields.collection_id,
    )
    .fetch_optional(&mut *tx)
    .await
    .map_err(DbError::Sqlx)?
    .ok_or(DbError::NotFound)?;

    let rows = if let Some(ingredients) = ingredients {
        sqlx::query!("DELETE FROM cocktail_ingredients WHERE cocktail_id = $1", id)
            .execute(&mut *tx)
            .await
            .map_err(DbError::Sqlx)?;
        insert_ingredients(&mut tx, id, ingredients).await?
    } else {
        list_ingredients_tx(&mut tx, id).await?
    };

    tx.commit().await.map_err(DbError::Sqlx)?;
    Ok((cocktail, rows))
}

async fn list_ingredients_tx(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    cocktail_id: Uuid,
) -> Result<Vec<CocktailIngredient>, DbError> {
    sqlx::query_as!(
        CocktailIngredient,
        r#"
        SELECT id, cocktail_id, ingredient_id, qty, unit, order_index, notes
        FROM cocktail_ingredients WHERE cocktail_id = $1
        ORDER BY order_index
        "#,
        cocktail_id,
    )
    .fetch_all(&mut **tx)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn delete(pool: &DbPool, id: Uuid) -> Result<(), DbError> {
    let result = sqlx::query!("DELETE FROM cocktails WHERE id = $1", id)
        .execute(pool)
        .await
        .map_err(DbError::Sqlx)?;
    if result.rows_affected() == 0 {
        return Err(DbError::NotFound);
    }
    Ok(())
}

pub enum SearchScope {
    Mine { owner_id: Uuid },
    Org { org_id: Uuid },
    All { owner_id: Uuid, org_ids: Vec<Uuid> },
}

/// All fields are already-resolved by the caller: `ingredient_ids` is the
/// hierarchy-expanded descendant set for the single standard "ingredient"
/// filter; `must_include_cocktail_ids` is the pre-intersected set of cocktail
/// ids satisfying every advanced must-include ingredient; `can_include_ids`
/// is the union of resolved descendant sets for advanced can-include
/// ingredients, used only for ranking, never to exclude a row.
#[derive(Debug, Clone, Default)]
pub struct SearchFilters {
    pub name: Option<String>,
    pub glassware: Option<String>,
    pub method: Option<String>,
    pub tag: Option<String>,
    pub collection_id: Option<Uuid>,
    /// The "Unsorted" virtual menu (orgs-ui-design.md follow-up): true means
    /// "only cocktails with no collection at all," distinct from
    /// `collection_id: None` above, which means "don't filter by collection"
    /// (i.e. every cocktail, assigned or not). The frontend only ever sends
    /// one of the two, never both.
    pub unassigned_only: bool,
    pub ingredient_ids: Option<Vec<Uuid>>,
    pub must_include_cocktail_ids: Option<Vec<Uuid>>,
    pub can_include_ids: Option<Vec<Uuid>>,
}

/// The natural-key building block for must/can-include: which cocktails have
/// at least one ingredient line matching any of `ingredient_ids`.
pub async fn ids_with_ingredient_in(pool: &DbPool, ingredient_ids: &[Uuid]) -> Result<Vec<Uuid>, DbError> {
    sqlx::query_scalar!(
        "SELECT DISTINCT cocktail_id FROM cocktail_ingredients WHERE ingredient_id = ANY($1)",
        ingredient_ids,
    )
    .fetch_all(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn search(
    pool: &DbPool,
    scope: SearchScope,
    filters: &SearchFilters,
    page: i64,
) -> Result<Vec<Cocktail>, DbError> {
    let (limit, offset) = crate::pagination::limit_offset(page);
    let name = filters.name.as_deref();
    let glassware = filters.glassware.as_deref();
    let method = filters.method.as_deref();
    let tag = filters.tag.as_deref();
    let collection_id = filters.collection_id;
    let unassigned_only = filters.unassigned_only;
    let ingredient_ids = filters.ingredient_ids.as_deref();
    let must_include_cocktail_ids = filters.must_include_cocktail_ids.as_deref();
    let can_include_ids = filters.can_include_ids.as_deref();

    match scope {
        SearchScope::Mine { owner_id } => sqlx::query_as!(
            Cocktail,
            r#"
            SELECT id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at,
              COALESCE((SELECT o.org_type = 'system' FROM orgs o WHERE o.id = cocktails.org_id), false) AS "is_classic!"
            FROM cocktails
            WHERE owner_id = $1
              AND ($2::text IS NULL OR name ILIKE '%' || $2 || '%')
              AND ($3::text IS NULL OR glassware = $3)
              AND ($4::text IS NULL OR method = $4)
              AND ($5::text IS NULL OR tags @> ARRAY[$5]::text[])
              AND ($6::uuid IS NULL OR collection_id = $6)
              AND ($7::bool = false OR collection_id IS NULL)
              AND ($8::uuid[] IS NULL OR EXISTS (
                    SELECT 1 FROM cocktail_ingredients ci WHERE ci.cocktail_id = cocktails.id AND ci.ingredient_id = ANY($8)
                  ))
              AND ($9::uuid[] IS NULL OR id = ANY($9))
            ORDER BY
              CASE WHEN $10::uuid[] IS NULL THEN 0 ELSE (
                SELECT count(*) FROM cocktail_ingredients ci WHERE ci.cocktail_id = cocktails.id AND ci.ingredient_id = ANY($10)
              ) END DESC,
              name ASC
            LIMIT $11 OFFSET $12
            "#,
            owner_id,
            name,
            glassware,
            method,
            tag,
            collection_id,
            unassigned_only,
            ingredient_ids,
            must_include_cocktail_ids,
            can_include_ids,
            limit,
            offset,
        )
        .fetch_all(pool)
        .await
        .map_err(DbError::Sqlx),

        SearchScope::Org { org_id } => sqlx::query_as!(
            Cocktail,
            r#"
            SELECT id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at,
              COALESCE((SELECT o.org_type = 'system' FROM orgs o WHERE o.id = cocktails.org_id), false) AS "is_classic!"
            FROM cocktails
            WHERE org_id = $1
              AND ($2::text IS NULL OR name ILIKE '%' || $2 || '%')
              AND ($3::text IS NULL OR glassware = $3)
              AND ($4::text IS NULL OR method = $4)
              AND ($5::text IS NULL OR tags @> ARRAY[$5]::text[])
              AND ($6::uuid IS NULL OR collection_id = $6)
              AND ($7::bool = false OR collection_id IS NULL)
              AND ($8::uuid[] IS NULL OR EXISTS (
                    SELECT 1 FROM cocktail_ingredients ci WHERE ci.cocktail_id = cocktails.id AND ci.ingredient_id = ANY($8)
                  ))
              AND ($9::uuid[] IS NULL OR id = ANY($9))
            ORDER BY
              CASE WHEN $10::uuid[] IS NULL THEN 0 ELSE (
                SELECT count(*) FROM cocktail_ingredients ci WHERE ci.cocktail_id = cocktails.id AND ci.ingredient_id = ANY($10)
              ) END DESC,
              name ASC
            LIMIT $11 OFFSET $12
            "#,
            org_id,
            name,
            glassware,
            method,
            tag,
            collection_id,
            unassigned_only,
            ingredient_ids,
            must_include_cocktail_ids,
            can_include_ids,
            limit,
            offset,
        )
        .fetch_all(pool)
        .await
        .map_err(DbError::Sqlx),

        SearchScope::All { owner_id, org_ids } => sqlx::query_as!(
            Cocktail,
            r#"
            SELECT id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at,
              COALESCE((SELECT o.org_type = 'system' FROM orgs o WHERE o.id = cocktails.org_id), false) AS "is_classic!"
            FROM cocktails
            WHERE (owner_id = $1 OR org_id = ANY($2))
              AND ($3::text IS NULL OR name ILIKE '%' || $3 || '%')
              AND ($4::text IS NULL OR glassware = $4)
              AND ($5::text IS NULL OR method = $5)
              AND ($6::text IS NULL OR tags @> ARRAY[$6]::text[])
              AND ($7::uuid IS NULL OR collection_id = $7)
              AND ($8::bool = false OR collection_id IS NULL)
              AND ($9::uuid[] IS NULL OR EXISTS (
                    SELECT 1 FROM cocktail_ingredients ci WHERE ci.cocktail_id = cocktails.id AND ci.ingredient_id = ANY($9)
                  ))
              AND ($10::uuid[] IS NULL OR id = ANY($10))
            ORDER BY
              CASE WHEN $11::uuid[] IS NULL THEN 0 ELSE (
                SELECT count(*) FROM cocktail_ingredients ci WHERE ci.cocktail_id = cocktails.id AND ci.ingredient_id = ANY($11)
              ) END DESC,
              name ASC
            LIMIT $12 OFFSET $13
            "#,
            owner_id,
            &org_ids,
            name,
            glassware,
            method,
            tag,
            collection_id,
            unassigned_only,
            ingredient_ids,
            must_include_cocktail_ids,
            can_include_ids,
            limit,
            offset,
        )
        .fetch_all(pool)
        .await
        .map_err(DbError::Sqlx),
    }
}
