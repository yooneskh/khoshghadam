
/* responsibility */

// Creates the typed controller
// for one fixed singleton row.


/* singleton */

import { type, Type } from 'arktype';
import { MongoServerError } from 'mongodb';
import { normalizeDocumentIds } from '../libs/normalize-document-ids';


export interface UnifiedSingletonController<T> {
  schema: UnifiedResourceController<T>['schema'];
  retrieve: (args?: { select?: string[], populate?: Record<string, string[]> | undefined }) => ReturnType<UnifiedResourceController<T>['retrieve']>;
  update: (args: { document: Partial<T> }) => ReturnType<UnifiedResourceController<T>['update']>;
}


export function createUnifiedSingletonController<T extends object>(props: { resource: string, schema: any, type: Type<T>, meta?: Partial<Record<Extract<keyof T, string>, ResourceMeta>>, defaults?: T }): UnifiedSingletonController<T> {

  const validatedDefaults = props.type(props.defaults ?? {});

  if (validatedDefaults instanceof type.errors) {
    throw new Error(`singleton "${props.resource}" defaults are invalid: ${validatedDefaults.summary}`);
  }


  const dbo = createUnifiedResourceController({
    resource: props.resource,
    schema: props.schema,
    type: props.type,
    meta: props.meta,
  });


  let resourceId: string | undefined;


  async function ensureDocument() {

    if (resourceId) {
      return resourceId;
    }


    const collection = await loadDbClient().then(it => it.collection(props.resource));
    const existing = await collection.findOne({});

    if (existing) {
      resourceId = String(existing._id);
      return resourceId;
    }


    const documentId = `singleton:${props.resource}`;

    const document = {
      ...radCloneDeep(validatedDefaults),
      _id: documentId,
      createdAt: Date.now(),
    };


    const validatedDocument = props.type(document);

    if (validatedDocument instanceof type.errors) {
      throw new Error(`singleton "${props.resource}" defaults are invalid: ${validatedDocument.summary}`);
    }


    normalizeDocumentIds(document);


    try {

      await collection.insertOne(document);

      resourceId = documentId;
      return resourceId;

    }
    catch (error) {

      if (!(error instanceof MongoServerError) || Number(error.code) !== 11000) {
        throw error;
      }


      const winner = await collection.findOne({
        _id: documentId as any,
      });

      if (!winner) {
        throw error;
      }


      resourceId = String(winner._id);
      return resourceId;

    }

  }


  return {
    schema: () => dbo.schema(),
    retrieve: async args => {

      const resourceId = await ensureDocument();


      return dbo.retrieve({
        resourceId,
        select: args?.select,
        populate: args?.populate,
      });

    },
    update: async args => {

      const resourceId = await ensureDocument();


      return dbo.update({
        resourceId,
        document: args.document,
      });

    },
  };

}
