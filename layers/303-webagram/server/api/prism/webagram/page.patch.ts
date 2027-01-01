
/* responsibility */

// Updates the current host's webagram page image
// and description for its business owner.


import { assertPrismWebagramOwner } from '../../../libs/assert-prism-webagram-owner';


export default defineEventHandler(async event => {

  const { page } = await assertPrismWebagramOwner(event);


  const body = await assertBody({
    event,
    schema: {
      'image?': 'string',
      'description?': 'string',
    },
  });


  const document: { image?: string, description?: string } = {};

  if (body.image) {
    document.image = body.image;
  }

  if (body.description !== undefined) {
    document.description = body.description;
  }


  return app.webagramPages.dbo.update({
    resourceId: page._id,
    document,
  });

});
