<script setup>

/* responsibility */

// Shows the learning center window
// with links to flash lessons and journeys.


/* page */

definePageMeta({
  name: 'desktop.learning-center',
});


/* seo */

useHead({
  title: 'Learning Center',
});

useSeoMeta({
  description: 'Browse flash card lessons and structured learning journeys.',
});

useJsonld({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      'itemListElement': [
        {
          '@type': 'ListItem',
          'position': 1,
          'name': 'Home',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com',
            'name': 'Home',
          },
        },
        {
          '@type': 'ListItem',
          'position': 2,
          'name': 'Learning Center',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com/learning-center',
            'name': 'Learning Center',
          },
        },
      ],
    },
    {
      '@type': 'CollectionPage',
      'name': 'Learning Center',
      'description': 'Browse flash card lessons and structured learning journeys.',
      'url': 'https://khoshghadam.com/learning-center',
      'mainEntity': {
        '@type': 'ItemList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Flash Lessons',
            'url': 'https://khoshghadam.com/flash-cards',
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': 'Flash Journeys',
            'url': 'https://khoshghadam.com/flash-card-journeys',
          },
        ],
      },
    },
  ],
});


/* entries */

const entries = [
  {
    pito: 'address-book',
    name: 'Flash Lessons',
    to: {
      name: 'flash-cards.list',
    },
  },
  {
    pito: 'address-book',
    name: 'Flash Journeys',
    to: {
      name: 'flash-cards.flash-card-journeys.list',
    },
  },
];

</script>


<template>
  <window-base pito="address-book" title="Learning Center">
    <entries-table :items="entries" />
  </window-base>
</template>
