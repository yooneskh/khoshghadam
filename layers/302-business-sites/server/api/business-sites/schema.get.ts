
/* responsibility */

// Returns the business sites resource schema
// for admins with schema permission.


export default defineEventHandler(async event => {
  return handleResourceSchema({
    resource: 'businessSites',
    event,
    permission: 'admin.business-sites.schema',
  });
});
