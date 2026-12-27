
/* responsibility */

// Registers the business sites resource
// on the unified app registry.


const { schema, type, inferred } = parseSchema({
  'host': 'string',
  'kind': "'webagram'",
  'webagramPage?': 'string',
  'favicon?': 'string',
});


declare global {
  interface UnifiedAppRegistry {
    businessSites: {
      dbo: UnifiedResourceController<typeof inferred>;
    };
  }
};


export default defineNitroPlugin(() => {
  app.businessSites = {
    dbo: createUnifiedResourceController({
      resource: 'businessSites',
      schema,
      type,
      meta: {
        kind: {
          enum: [
            {
              value: 'webagram',
              label: 'Webagram',
            },
          ],
        },
        webagramPage: {
          if: {
            kind: 'webagram',
          },
          resource: 'webagramPages',
        },
        favicon: {
          resource: 'media',
        },
      },
      indexes: [
        {
          key: {
            host: 1,
          },
          unique: true,
        },
      ],
    }),
  };
});
