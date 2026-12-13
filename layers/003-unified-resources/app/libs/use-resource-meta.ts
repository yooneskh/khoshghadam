
/* responsibility */

// Maps a resource's schema
// to form fields and table columns.


/* resource */

import { retrieveResourceSchema } from './retrieve-resource-schema';


export function useResourceMeta(args: { resource: MaybeRefOrGetter<string> }) {

  const { resourcePath } = useResourceName({
    resource: args.resource,
  });


  const schema = computedAsync<any>(async () => {

    if (!resourcePath.value) {
      return [];
    }


    return await retrieveResourceSchema({
      resourcePath: resourcePath.value,
    });

  });

  const meta = computed(() => {
    return schema.value || [];
  });

  const fields = computed(() => {
    return radSelect(meta.value, convertMetaToField, it => !it.hidden);
  });

  const columns = computed(() => {
    return [
      ...radSelect(meta.value, it => ({
        accessorKey: it.key,
        header: it.title ?? radTitle(it.key),
        resource: it.resource,
        width: it.width,
        cellClass: it.cellClass,
        type: it.type,
        items: it.items,
        enum: it.enum,
        labelFormat: it.labelFormat,
      }), it => !it.hidden && !it.hideInTable),
      {
        accessorKey: 'createdAt',
        header: 'Created',
        type: 'date',
        cellClass: 'inline-block ltr tabular-nums tracking-[-0.1em]!',
      },
      {
        accessorKey: 'updatedAt',
        header: 'Updated',
        type: 'date',
        cellClass: 'inline-block ltr tabular-nums tracking-[-0.1em]!',
      },
    ];
  });


  return {
    meta,
    fields,
    columns,
  };

}

function convertMetaToField(meta: any) {

  const field: any = {
    key: meta.key,
    identifier: 'input',
    label: meta.title ?? radTitle(meta.key),
    width: meta.width,
  };


  if (meta.if) {
    field.if = meta.if;
  }


  if (meta.resource === 'media') {
    field.identifier = 'media';
    field.multiple = meta.type === 'array';
  }
  else if (meta.resource) {
    field.identifier = 'resource';
    field.resource = meta.resource;
    field.multiple = meta.type === 'array';
  }
  else if (meta.type === 'array' && meta.items.type === 'string') {
    field.identifier = 'tags';
  }
  else if (meta.type === 'array' && meta.items.type === 'object') {
    field.identifier = 'series';
    field.itemFields = meta.items.properties.map(convertMetaToField);
    field.seriesColumns = meta.seriesColumns;
  }
  else if (meta.longText) {
    field.identifier = 'textarea';
  }
  else if (meta.enum) {
    field.identifier = 'select';
    field.items = meta.enum;
  }
  else if (meta.type === 'boolean') {
    field.identifier = 'checkbox';
    field.controlLabel = meta.controlLabel;
  }
  else if (meta.labelFormat) {
    field.identifier = 'date';
  }
  else if (meta.type === 'number') {
    field.type = 'number';
  }


  return field;

}
