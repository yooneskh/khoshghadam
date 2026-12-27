
/* responsibility */

// Updates one business site
// for admins.


export default defineEventHandler(async event => {
  return handleResourceUpdate({
    resource: 'businessSites',
    event,
    permission: 'admin.business-sites.update',
  });
});
