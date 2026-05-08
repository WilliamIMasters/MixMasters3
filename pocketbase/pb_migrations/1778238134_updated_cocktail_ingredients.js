/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1228715025")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_Tzc4Aah6Ii` ON `cocktail_ingredients` (`cocktail_id`)",
      "CREATE INDEX `idx_wgBmKw8ojn` ON `cocktail_ingredients` (`order_index`)",
      "CREATE INDEX `idx_LUsPScfTbj` ON `cocktail_ingredients` (\n  `cocktail_id`,\n  `order_index`\n)"
    ]
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1228715025")

  // update collection data
  unmarshal({
    "indexes": []
  }, collection)

  return app.save(collection)
})
