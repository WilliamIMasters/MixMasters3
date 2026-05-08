/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4276123210")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_3eTC792ML1` ON `cocktails` (`owner_id`)",
      "CREATE INDEX `idx_yqrzjHEgT5` ON `cocktails` (`updated`)",
      "CREATE INDEX `idx_H5kEmYni6k` ON `cocktails` (`name`)",
      "CREATE INDEX `idx_w8snLfEqd2` ON `cocktails` (\n  `owner_id`,\n  `updated`\n)"
    ]
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4276123210")

  // update collection data
  unmarshal({
    "indexes": []
  }, collection)

  return app.save(collection)
})
