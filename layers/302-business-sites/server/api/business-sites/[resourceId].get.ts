
/* responsibility */

// Returns a single business site
// for admins with retrieve access.


export default defineEventHandler(async event => {
  return handleResourceRetrieve({
    resource: 'businessSites',
    event,
    permission: 'admin.business-sites.retrieve',
  });
});
