
/* responsibility */

// Creates a business site
// for admins.


export default defineEventHandler(async event => {
  return handleResourceCreate({
    resource: 'businessSites',
    event,
    permission: 'admin.business-sites.create',
  });
});
