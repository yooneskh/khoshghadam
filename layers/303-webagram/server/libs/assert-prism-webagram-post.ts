
/* responsibility */

// Requires a webagram post to belong
// to the current host's page.


export async function assertPrismWebagramPost(args: { pageId: string, postId: string }) {

  const post = await app.webagramPosts.dbo.find({
    resourceId: args.postId,
  });

  if (!post || post.page !== args.pageId) {
    throw createError({
      statusCode: 404,
      statusMessage: 'post not found',
      message: 'post not found',
    });
  }


  return post;

}
