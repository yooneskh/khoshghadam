
/* responsibility */

// Updates one webagram post on the current host's page
// for its business owner.


import { assertPrismWebagramOwner } from '../../../../libs/assert-prism-webagram-owner';
import { assertPrismWebagramPost } from '../../../../libs/assert-prism-webagram-post';


export default defineEventHandler(async event => {

  const { page } = await assertPrismWebagramOwner(event);
  const postId = String(getRouterParam(event, 'postId'));


  await assertPrismWebagramPost({
    pageId: page._id,
    postId,
  });


  const body = await assertBody({
    event,
    schema: {
      'slides?': 'string[]',
      'description?': 'string',
    },
  });


  if (body.slides && !body.slides.length) {
    throw createError({
      statusCode: 400,
      statusMessage: 'slides required',
      message: 'slides required',
    });
  }


  const document = radPick(body, [
    'slides',
    'description',
  ]);


  return app.webagramPosts.dbo.update({
    resourceId: postId,
    document,
  });

});
