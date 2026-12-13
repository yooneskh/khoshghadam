
/* responsibility */

// Assigns an id to nested array objects
// that do not have one yet.


export function normalizeDocumentIds(value: any) {

  if (!value || typeof value !== 'object') {
    return;
  }


  if (Array.isArray(value)) {
    for (const item of value) {

      if (!item || typeof item !== 'object') {
        continue;
      }


      if (!('_id' in item)) {
        item._id = generateUuid();
      }


      normalizeDocumentIds(item);

    }
  }
  else {
    for (const key in value) {
      normalizeDocumentIds(value[key]);
    }
  }

}
