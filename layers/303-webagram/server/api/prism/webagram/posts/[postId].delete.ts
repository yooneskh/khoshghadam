
/* responsibility */

// Deletes one webagram post on the current host's page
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


  return app.webagramPosts.dbo.delete({
    resourceId: postId,
  });

});
