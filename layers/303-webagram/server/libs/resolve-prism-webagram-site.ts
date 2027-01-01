
/* responsibility */

// Resolves the webagram page and business
// for a mapped prism host.


export async function resolvePrismWebagramSite(event: H3Event) {

  const host = String(getQuery(event)?.host);


  const site = await app.businessSites.dbo.find({
    filter: {
      host,
    },
  });

  if (!site || site.kind !== 'webagram' || !site.webagramPage) {
    throw createError({
      statusCode: 404,
      statusMessage: 'site not found',
      message: 'site not found',
    });
  }


  const page = await app.webagramPages.dbo.find({
    resourceId: site.webagramPage,
  });

  if (!page) {
    throw createError({
      statusCode: 404,
      statusMessage: 'site not found',
      message: 'site not found',
    });
  }


  const business = await app.businesses.dbo.find({
    resourceId: page.business,
  });

  if (!business) {
    throw createError({
      statusCode: 404,
      statusMessage: 'site not found',
      message: 'site not found',
    });
  }


  return {
    site,
    page,
    business,
  };

}
