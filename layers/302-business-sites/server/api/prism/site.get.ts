
/* responsibility */

// Returns the public prism site payload
// for a mapped host.


export default defineEventHandler(async event => {

  const host = String(getQuery(event)?.host);


  const site = await app.businessSites.dbo.find({
    filter: {
      host,
    },
    populate: {
      favicon: [
        'name',
        'type',
        'path',
        'variants',
      ],
    },
  });

  if (!site) {
    throw createError({
      statusCode: 404,
      statusMessage: 'site not found',
      message: 'site not found',
    });
  }


  if (site.kind !== 'webagram' || !site.webagramPage) {
    throw createError({
      statusCode: 404,
      statusMessage: 'site not found',
      message: 'site not found',
    });
  }


  const page = await app.webagramPages.dbo.find({
    resourceId: site.webagramPage,
    populate: {
      image: [
        'name',
        'type',
        'path',
        'variants',
      ],
    },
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


  const posts = await app.webagramPosts.dbo.list({
    filter: {
      page: page._id,
    },
    sort: {
      createdAt: -1,
    },
    populate: {
      slides: [
        'name',
        'type',
        'path',
        'variants',
      ],
    },
  });


  return {
    host: site.host,
    kind: site.kind,
    favicon: site.favicon,
    page,
    posts,
    owner: business.owner,
  };

});
