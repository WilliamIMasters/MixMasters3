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
        RETURNING id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at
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
        SELECT id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at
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
        SELECT id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at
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
        RETURNING id, name, description, method, glassware, ice, garnish, prep_notes, tags, owner_id, org_id, collection_id, created_at, updated_at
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
