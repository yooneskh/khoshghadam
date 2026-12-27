
/* responsibility */

// Lists business sites
// for admins.


export default defineEventHandler(async event => {
  return handleResourceList({
    resource: 'businessSites',
    event,
    permission: 'admin.business-sites.list',
  });
});
