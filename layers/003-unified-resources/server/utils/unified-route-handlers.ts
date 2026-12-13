
/* responsibility */

// Implements standard REST handlers
// for unified resources.


/* resource */

import { extractFilterFromEvent, extractPopulateFromEvent, extractSelectFromEvent, extractSortFromEvent } from '../libs/extract-resource-query-from-event';


interface ResourceHandlerArgs {
  resource: string;
  event: H3Event;
  permission?: string;
}


export async function handleResourceSchema(args: ResourceHandlerArgs) {

  if (args.permission) {
    await assertUserPermission({
      event: args.event,
      permission: args.permission,
    });
  }


  return app[args.resource as keyof typeof app]?.dbo?.schema();

}

export async function handleResourceList(args: ResourceHandlerArgs) {

  if (args.permission) {
    await assertUserPermission({
      event: args.event,
      permission: args.permission,
    });
  }


  if (getQuery(args.event)?.single === 'true') {
    return app[args.resource as keyof typeof app]?.dbo?.find({
      filter: extractFilterFromEvent(args.event),
      select: extractSelectFromEvent(args.event),
      populate: extractPopulateFromEvent(args.event),
    });
  }
  else {
    return app[args.resource as keyof typeof app]?.dbo?.list({
      filter: extractFilterFromEvent(args.event),
      select: extractSelectFromEvent(args.event),
      sort: extractSortFromEvent(args.event),
      skip: Math.max(0, Math.trunc(Number(getQuery(args.event)?.skip ?? 0)) || 0),
      limit: radClamp(Math.trunc(Number(getQuery(args.event)?.limit ?? 300)) || 300, 1, 300),
      populate: extractPopulateFromEvent(args.event),
    });
  }

}

export async function handleResourceCount(args: ResourceHandlerArgs) {

  if (args.permission) {
    await assertUserPermission({
      event: args.event,
      permission: args.permission,
    });
  }


  return app[args.resource as keyof typeof app]?.dbo?.count({
    filter: extractFilterFromEvent(args.event),
  });

}

export async function handleResourceRetrieve(args: ResourceHandlerArgs) {

  if (args.permission) {
    await assertUserPermission({
      event: args.event,
      permission: args.permission,
    });
  }


  return app[args.resource as keyof typeof app]?.dbo?.retrieve({
    resourceId: getRouterParam(args.event, 'resourceId'),
    populate: extractPopulateFromEvent(args.event),
  });

}

export async function handleResourceCreate(args: ResourceHandlerArgs) {

  if (args.permission) {
    await assertUserPermission({
      event: args.event,
      permission: args.permission,
    });
  }


  return app[args.resource as keyof typeof app]?.dbo?.create({
    document: await readBody(args.event),
  });

}

export async function handleResourceUpdate(args: ResourceHandlerArgs) {

  if (args.permission) {
    await assertUserPermission({
      event: args.event,
      permission: args.permission,
    });
  }


  return app[args.resource as keyof typeof app]?.dbo?.update({
    resourceId: getRouterParam(args.event, 'resourceId'),
    document: await readBody(args.event),
  });

}

export async function handleResourceDelete(args: ResourceHandlerArgs) {

  if (args.permission) {
    await assertUserPermission({
      event: args.event,
      permission: args.permission,
    });
  }


  return app[args.resource as keyof typeof app]?.dbo?.delete({
    resourceId: getRouterParam(args.event, 'resourceId'),
  });

}
