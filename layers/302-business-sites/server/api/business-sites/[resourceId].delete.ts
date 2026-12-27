
/* responsibility */

// Deletes one business site
// for admins.


export default defineEventHandler(async event => {
  return handleResourceDelete({
    resource: 'businessSites',
    event,
    permission: 'admin.business-sites.delete',
  });
});
