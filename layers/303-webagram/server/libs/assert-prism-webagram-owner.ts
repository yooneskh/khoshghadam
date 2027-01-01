
/* responsibility */

// Requires the signed-in user to own
// the current host's webagram page.


import { resolvePrismWebagramSite } from './resolve-prism-webagram-site';


export async function assertPrismWebagramOwner(event: H3Event) {

  const { site, page, business } = await resolvePrismWebagramSite(event);


  const user = await assertUser({
    event,
  });


  if (business.owner !== user._id) {
    throw createUnauthorizedError();
  }


  return {
    site,
    page,
    business,
    user,
  };

}
