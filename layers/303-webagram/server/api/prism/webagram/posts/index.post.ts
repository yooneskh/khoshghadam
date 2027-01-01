
/* responsibility */

// Creates a webagram post on the current host's page
// for its business owner.


import { assertPrismWebagramOwner } from '../../../../libs/assert-prism-webagram-owner';


export default defineEventHandler(async event => {

  const { page, user } = await assertPrismWebagramOwner(event);


  const body = await assertBody({
    event,
    schema: {
      'slides': 'string[]',
      'description': 'string',
    },
  });


  if (!body.slides.length) {
    throw createError({
      statusCode: 400,
      statusMessage: 'slides required',
      message: 'slides required',
    });
  }


  return app.webagramPosts.dbo.create({
    document: {
      page: page._id,
      owner: user._id,
      slides: body.slides,
      description: body.description,
    },
  });

});
