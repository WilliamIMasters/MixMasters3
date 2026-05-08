/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1228715025")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\" && cocktail_id.owner_id = @request.auth.id",
    "deleteRule": "cocktail_id.owner_id = @request.auth.id",
    "listRule": "cocktail_id.owner_id = @request.auth.id",
    "updateRule": "cocktail_id.owner_id = @request.auth.id",
    "viewRule": "cocktail_id.owner_id = @request.auth.id"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1228715025")

  // update collection data
  unmarshal({
    "createRule": null,
    "deleteRule": null,
    "listRule": null,
    "updateRule": null,
    "viewRule": null
  }, collection)

  return app.save(collection)
})
