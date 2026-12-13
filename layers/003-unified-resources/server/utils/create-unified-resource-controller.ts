
/* responsibility */

// Creates the typed Mongo controller
// of one resource.


/* interface */

type AddIdToNestedArrayObjects<T> = (
  T extends (infer Item)[]
    ? Item extends object
      ? (AddIdToNestedArrayObjects<Item> & {
          _id: string;
        })[]
      : T
    : T extends object
      ? {
          [Key in keyof T]: AddIdToNestedArrayObjects<T[Key]>;
        }
      : T
);

type UnifiedResourceDocument<T> = AddIdToNestedArrayObjects<T> & {
  _id: string;
  createdAt: number;
  updatedAt?: number;
};

export interface ResourceMeta {
  title?: string;
  if?: any;
  resource?: string;
  width?: number;
  cellClass?: string;
  hidden?: boolean;
  hideInTable?: boolean;
  children?: Record<string, ResourceMeta>;
  seriesColumns?: number;
  longText?: boolean;
  enum?: {
    label: string;
    value: string | number;
    color?: string;
  }[];
  labelFormat?: string;
  controlLabel?: string;
}

export interface UnifiedResourceIndex {
  key: Record<string, 1 | -1>;
  name?: string;
  unique?: boolean;
  sparse?: boolean;
  hidden?: boolean;
  expireAfterSeconds?: number;
}

export interface UnifiedResourceController<T> {
  schema: () => any;
  list: (args: { filter?: any, select?: string[], sort?: any, skip?: any, limit?: any, populate?: Record<string, string[]> | undefined }) => Promise<UnifiedResourceDocument<T>[]>;
  count: (args: { filter?: any }) => Promise<number>;
  aggregate: (args: { pipeline: any[] }) => Promise<any[]>;
  find: (args: { resourceId?: string, filter?: any, select?: string[], populate?: Record<string, string[]> | undefined }) => Promise<UnifiedResourceDocument<T> | undefined>;
  retrieve: (args: { resourceId?: string, filter?: any, select?: string[], populate?: Record<string, string[]> | undefined }) => Promise<UnifiedResourceDocument<T>>;
  create: (args: { document: T }) => Promise<UnifiedResourceDocument<T>>;
  update: (args: { resourceId?: string, document: Partial<T> }) => Promise<UnifiedResourceDocument<T>>;
  updateQuery: (args: { resourceId?: string, query: any }) => Promise<UnifiedResourceDocument<T>>;
  delete: (args: { resourceId?: string }) => Promise<UnifiedResourceDocument<T>>;
}


/* controller */

import { type, Type } from 'arktype';
import { ensureCollectionIndexes } from '../libs/ensure-collection-indexes';
import { normalizeDocumentIds } from '../libs/normalize-document-ids';


type PopulateNode = {
  document: any;
  meta: any;
  parents: string[];
};

type PopulateSlot = {
  holder: any;
  key: string | number;
  id: string;
  resource: string;
  select: string[] | undefined;
  parents: string[];
};

type PopulateIndex = {
  exact: Record<string, string[]>;
  ancestor: Set<string>;
};


const resourceRegistry = new Map<string, any>();
const populateDepthCap = 16;


function convertPropertyToSchema(schema: any, properties: any, meta: any): any {
  return radListify(schema as Record<string, any>, (it, schemaItem) => {

    const key = it.replaceAll('?', '');

    return {
      key,
      ...(properties[key]),
      ...(meta?.[key] ?? {}),
      items: !properties[key]?.items ? undefined : {
        ...properties[key].items,
        properties: !properties[key].items.properties ? undefined : convertPropertyToSchema(schemaItem[0], properties[key].items.properties, meta?.[key]?.children),
      },
    };

  });
}

export function createUnifiedResourceController<T extends object>(props: { resource: string, schema: any, type: Type<T>, meta?: Partial<Record<Extract<keyof T, string>, ResourceMeta>>, indexes?: UnifiedResourceIndex[] }): UnifiedResourceController<T> {

  const collectionName = props.resource;


  if (props.meta) {
    resourceRegistry.set(collectionName, props.meta);
  }


  if (props.indexes !== undefined) {
    ensureCollectionIndexes({
      collectionName,
      indexes: props.indexes,
    }).catch(error => {
      console.error(`failed to ensure indexes for resource "${collectionName}"`, error);
      process.exit(1);
    });
  }


  return {
    schema: () => {
      return convertPropertyToSchema(props.schema, (props.type.toJsonSchema() as any)?.properties, props.meta);
    },
    list: async args => {

      const collection = await loadDbClient().then(it => it.collection(collectionName));


      const documents = await collection.find(args.filter).project(selectToProjection(args.select)).sort(args.sort).skip(args.skip ?? 0).limit(args.limit ?? 0).toArray() as unknown as UnifiedResourceDocument<T>[];


      if (args.populate) {
        await populateDocuments({
          documents,
          meta: props.meta,
          populate: args.populate,
        });
      }


      return documents;

    },
    count: async args => {
      const collection = await loadDbClient().then(it => it.collection(collectionName));
      return collection.countDocuments(args.filter);
    },
    aggregate: async args => {
      const collection = await loadDbClient().then(it => it.collection(collectionName));
      return collection.aggregate(args.pipeline).toArray();
    },
    find: async args => {

      const collection = await loadDbClient().then(it => it.collection(collectionName));


      const filter = args.resourceId ? {
        _id: args.resourceId as any,
      } : args.filter;

      const projection = selectToProjection(args.select);

      const document = await collection.findOne(filter, {
        projection,
      });


      if (!document) {
        return undefined;
      }


      if (args.populate) {
        await populateDocuments({
          documents: [
            document,
          ],
          meta: props.meta,
          populate: args.populate,
        });
      }


      return document as unknown as UnifiedResourceDocument<T>;

    },
    retrieve: async args => {

      const collection = await loadDbClient().then(it => it.collection(collectionName));


      const filter = args.resourceId ? {
        _id: args.resourceId as any,
      } : args.filter;

      const projection = selectToProjection(args.select);

      const document = await collection.findOne(filter, {
        projection,
      });


      if (!document) {
        throw createError({
          statusCode: 404,
          statusMessage: 'document not found',
          message: 'document not found',
        });
      }


      if (args.populate) {
        await populateDocuments({
          documents: [
            document,
          ],
          meta: props.meta,
          populate: args.populate,
        });
      }


      return document as unknown as UnifiedResourceDocument<T>;

    },
    create: async args => {

      const collection = await loadDbClient().then(it => it.collection(collectionName));


      const document = {
        ...args.document,
        _id: generateUuid() as any,
        createdAt: Date.now(),
      };


      const validatedDocument = props.type(document);

      if (validatedDocument instanceof type.errors) {
        throw createError({
          statusCode: 400,
          statusMessage: 'document is invalid',
          message: `document is invalid: ${validatedDocument.summary}`,
        });
      }


      normalizeDocumentIds(document);


      await collection.insertOne(document);


      return validatedDocument as unknown as UnifiedResourceDocument<T>;

    },
    update: async args => {

      const collection = await loadDbClient().then(it => it.collection(collectionName));


      const document = await collection.findOne({
        _id: args.resourceId as any,
      });


      if (!document) {
        throw createError({
          statusCode: 404,
          statusMessage: 'document not found',
          message: 'document not found',
        });
      }


      const updatedDocument = radOmit({
        ...document,
        ...args.document,
      }, [
        '_id',
        'createdAt',
        'updatedAt',
      ]);


      const validatedDocument = props.type(updatedDocument);

      if (validatedDocument instanceof type.errors) {
        throw createError({
          statusCode: 400,
          statusMessage: 'document is invalid',
          message: `document is invalid: ${validatedDocument.summary}`,
        });
      }


      const finalDocument = {
        _id: document._id,
        ...updatedDocument,
        createdAt: document.createdAt,
        updatedAt: Date.now(),
      };


      normalizeDocumentIds(finalDocument);


      const setDocument = radOmit(finalDocument as Record<string, any>, [
        '_id',
      ]);

      await collection.updateOne({
        _id: args.resourceId as any,
      }, {
        $set: setDocument,
      });


      return finalDocument as unknown as UnifiedResourceDocument<T>;

    },
    updateQuery: async args => {

      const collection = await loadDbClient().then(it => it.collection(collectionName));


      const query = {
        ...args.query,
        $set: {
          ...args.query?.$set,
          updatedAt: Date.now(),
        },
      };


      const document = await collection.findOneAndUpdate({
        _id: args.resourceId as any,
      }, query, {
        returnDocument: 'after',
      });


      if (!document) {
        throw createError({
          statusCode: 404,
          statusMessage: 'document not found',
          message: 'document not found',
        });
      }


      return document as unknown as UnifiedResourceDocument<T>;

    },
    delete: async args => {

      const collection = await loadDbClient().then(it => it.collection(collectionName));


      const document = await collection.findOne({
        _id: args.resourceId as any,
      });


      if (!document) {
        throw createError({
          statusCode: 404,
          statusMessage: 'document not found',
          message: 'document not found',
        });
      }


      await collection.deleteOne({
        _id: document._id,
      });


      return document as unknown as UnifiedResourceDocument<T>;

    },
  };

}

function selectToProjection(select?: string[]) {
  if (!select) {
    return undefined;
  }
  else {
    return radZipToObject(select, 1) as any;
  }
}

function buildPopulateIndex(populate: Record<string, string[]>): PopulateIndex {

  const ancestor = new Set<string>();


  for (const path of Object.keys(populate)) {

    const parts = path.split('.');


    for (let index = 1; index < parts.length; index++) {
      ancestor.add(parts.slice(0, index).join('.'));
    }

  }


  return {
    exact: populate,
    ancestor,
  };

}

function resolvePopulate(path: string, index: PopulateIndex) {
  if (path in index.exact) {

    const fields = index.exact[path];

    return {
      select: fields?.[0] ? fields : undefined,
    };

  }
  else if (index.ancestor.has(path)) {
    return {
      select: undefined,
    };
  }
  else {
    return undefined;
  }
}

function collectPopulateSlots(args: { node: PopulateNode, index: PopulateIndex, slots: PopulateSlot[] }) {

  const document = args.node.document;
  const meta = args.node.meta;


  if (!document || typeof document !== 'object' || Array.isArray(document) || !meta) {
    return;
  }


  for (const key in document) {

    const value = document[key];

    const populatePath = [
      ...args.node.parents,
      key,
    ];

    const resolved = resolvePopulate(populatePath.join('.'), args.index);
    const targetMeta = meta[key];


    if (typeof value !== 'string' && !Array.isArray(value)) {
      continue;
    }

    if (!targetMeta || !resolved || (!targetMeta.resource && !targetMeta.children)) {
      continue;
    }


    if (typeof value === 'string' && targetMeta.resource) {
      args.slots.push({
        holder: document,
        key,
        id: value,
        resource: targetMeta.resource,
        select: resolved.select,
        parents: populatePath,
      });
    }
    else if (Array.isArray(value)) {
      for (let index = 0; index < value.length; index++) {

        const item = value[index];


        if (typeof item === 'string' && targetMeta.resource) {
          args.slots.push({
            holder: value,
            key: index,
            id: item,
            resource: targetMeta.resource,
            select: resolved.select,
            parents: populatePath,
          });
        }
        else if (item && typeof item === 'object' && targetMeta.children) {
          collectPopulateSlots({
            node: {
              document: item,
              meta: targetMeta.children,
              parents: populatePath,
            },
            index: args.index,
            slots: args.slots,
          });
        }

      }
    }

  }

}

function copyPopulateDocument(found: any, select: string[] | undefined) {
  if (!select) {
    return radCloneDeep(found);
  }
  else {
    return radCloneDeep({
      _id: found._id,
      ...radPick(found, select),
    });
  }
}

async function loadPopulateGroup(group: PopulateSlot[]) {

  let byId = new Map<string, any>();
  const list = (app[group[0]?.resource as keyof typeof app]?.dbo as { list?: (args: { filter?: any, select?: string[] }) => Promise<any[]> } | undefined)?.list;


  if (list) {

    const wantsFull = group.some(it => !it.select);
    const select = wantsFull ? undefined : radUnique(group.flatMap(it => it.select ?? []));
    const ids = radUnique(group.map(it => it.id));


    if (ids.length) {

      const documents = await list({
        filter: {
          _id: {
            $in: ids,
          },
        },
        select,
      });


      byId = radMapify(documents, (it): string => it._id);

    }

  }


  const nodes: PopulateNode[] = [];


  for (const slot of group) {

    const found = byId.get(slot.id);
    const document = found ? copyPopulateDocument(found, slot.select) : undefined;


    slot.holder[slot.key] = document;


    if (document) {
      nodes.push({
        document,
        meta: resourceRegistry.get(slot.resource),
        parents: slot.parents,
      });
    }

  }


  return nodes;

}

async function loadPopulateSlots(slots: PopulateSlot[]) {
  const groups = Object.values(radGroup(slots, it => it.resource));
  const loaded = await Promise.all(groups.map(it => loadPopulateGroup(it ?? [])));
  return radFlat(loaded);
}

async function populateDocuments(args: { documents: any[], meta: any, populate: Record<string, string[]> }) {

  const index = buildPopulateIndex(args.populate);
  let nodes: PopulateNode[] = [];


  for (const document of args.documents) {

    if (!document || typeof document !== 'object' || Array.isArray(document)) {
      continue;
    }


    nodes.push({
      document,
      meta: args.meta,
      parents: [],
    });

  }


  for (let depth = 0; depth < populateDepthCap; depth++) {

    const slots: PopulateSlot[] = [];


    for (const node of nodes) {
      collectPopulateSlots({
        node,
        index,
        slots,
      });
    }


    if (!slots.length) {
      return;
    }


    nodes = await loadPopulateSlots(slots);

  }


  const overflow: PopulateSlot[] = [];


  for (const node of nodes) {
    collectPopulateSlots({
      node,
      index,
      slots: overflow,
    });
  }


  if (overflow.length) {
    throw new Error('populate depth exceeded');
  }

}
