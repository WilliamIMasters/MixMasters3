/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_2452428166")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\" && organization.owner = @request.auth.id && status = \"pending\"",
    "deleteRule": "@request.auth.id != \"\" && organization.owner = @request.auth.id",
    "listRule": "@request.auth.id != \"\" && (organization.owner = @request.auth.id || invitedEmail = @request.auth.email)",
    "updateRule": "@request.auth.id != \"\" && (\n  organization.owner = @request.auth.id ||\n  (invitedEmail = @request.auth.email && (@request.body.status = \"accepted\" || @request.body.status = \"rejected\"))\n)",
    "viewRule": "@request.auth.id != \"\" && (organization.owner = @request.auth.id || invitedEmail = @request.auth.email)"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2452428166")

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
