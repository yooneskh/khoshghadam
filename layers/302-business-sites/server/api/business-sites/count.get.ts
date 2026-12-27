
/* responsibility */

// Counts business sites
// for admins.


export default defineEventHandler(async event => {
  return handleResourceCount({
    resource: 'businessSites',
    event,
    permission: 'admin.business-sites.count',
  });
});
