/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3146854971")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_THOpnorPPg` ON `ingredients` (`name`)",
      "CREATE INDEX `idx_ii6FrLNi3C` ON `ingredients` (`parent_id`)"
    ]
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3146854971")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_THOpnorPPg` ON `ingredients` (`name`)"
    ]
  }, collection)

  return app.save(collection)
})
