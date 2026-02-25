/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4276123210")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\" && @request.body.owner = @request.auth.id",
    "deleteRule": "@request.auth.id = owner",
    "listRule": "@request.auth.id != \"\"",
    "updateRule": "@request.auth.id = owner",
    "viewRule": "@request.auth.id != \"\""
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
