/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4276123210")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\" && @request.body.owner_id = @request.auth.id",
    "deleteRule": "owner_id = @request.auth.id",
    "listRule": "owner_id = @request.auth.id",
    "updateRule": "owner_id = @request.auth.id",
    "viewRule": "owner_id = @request.auth.id"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4276123210")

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
