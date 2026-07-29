use std::collections::HashMap;
use std::str::FromStr;

use rust_decimal::Decimal;
use uuid::Uuid;

pub mod data;

async fn seed_ingredient_tree(
    pool: &db::DbPool,
    nodes: &'static [data::IngredientNode],
) -> anyhow::Result<HashMap<&'static str, Uuid>> {
    let mut ids = HashMap::new();
    let mut stack: Vec<(&'static data::IngredientNode, Option<Uuid>)> =
        nodes.iter().map(|n| (n, None)).collect();

    while let Some((node, parent_id)) = stack.pop() {
        let ingredient = db::ingredients::upsert(pool, node.name, node.category, parent_id).await?;
        ids.insert(node.name, ingredient.id);
        for child in node.children {
            stack.push((child, Some(ingredient.id)));
        }
    }

    Ok(ids)
}

async fn seed_cocktail(
    pool: &db::DbPool,
    org_id: Uuid,
    ingredient_ids: &HashMap<&'static str, Uuid>,
    cocktail: &data::CocktailData,
) -> anyhow::Result<()> {
    let fields = db::cocktails::CocktailFields {
        name: cocktail.name.to_string(),
        description: Some(cocktail.description.to_string()),
        method: Some(cocktail.method.to_string()),
        glassware: Some(cocktail.glassware.to_string()),
        ice: Some(cocktail.ice.to_string()),
        garnish: None,
        prep_notes: None,
        tags: cocktail.tags.iter().map(|s| s.to_string()).collect(),
        owner_id: None,
        org_id: Some(org_id),
        collection_id: None,
    };

    let ingredients = cocktail
        .ingredients
        .iter()
        .enumerate()
        .map(|(i, line)| {
            let ingredient_id = *ingredient_ids.get(line.ingredient_name).ok_or_else(|| {
                anyhow::anyhow!("seed data references unknown ingredient: {}", line.ingredient_name)
            })?;
            Ok(db::cocktails::NewIngredientLine {
                ingredient_id,
                qty: Decimal::from_str(line.qty)?,
                unit: line.unit.to_string(),
                order_index: i as i32,
                notes: line.notes.map(|s| s.to_string()),
            })
        })
        .collect::<anyhow::Result<Vec<_>>>()?;

    match db::cocktails::find_by_org_and_name(pool, org_id, cocktail.name).await? {
        Some(existing) => {
            db::cocktails::update(pool, existing.id, &fields, Some(&ingredients)).await?;
        }
        None => {
            db::cocktails::create(pool, &fields, &ingredients).await?;
        }
    }

    Ok(())
}

/// Idempotently provisions the Mix Masters Classics system org, its
/// ingredient tree, and its starter set of classic cocktails. Safe to call
/// repeatedly -- every write is a find-by-natural-key upsert.
pub async fn seed(
    pool: &db::DbPool,
    redis: &mut redis::aio::ConnectionManager,
) -> anyhow::Result<()> {
    let org = db::orgs::upsert_system_org(
        pool,
        db::seed_constants::MIX_MASTERS_CLASSICS_ORG_ID,
        "Mix Masters Classics",
        Some("A curated library of classic cocktail recipes, seeded for every bar."),
    )
    .await?;

    let ingredient_ids = seed_ingredient_tree(pool, data::INGREDIENT_TREE).await?;
    // The ingredient tree just (re)changed -- flush the hierarchy-resolution
    // cache once, rather than per individual upsert (see db::ingredients).
    db::ingredients::invalidate_descendant_cache(redis).await?;

    for cocktail in data::CLASSIC_COCKTAILS {
        seed_cocktail(pool, org.id, &ingredient_ids, cocktail).await?;
    }

    tracing::info!(
        ingredients = ingredient_ids.len(),
        cocktails = data::CLASSIC_COCKTAILS.len(),
        "seeded Mix Masters Classics"
    );

    Ok(())
}
