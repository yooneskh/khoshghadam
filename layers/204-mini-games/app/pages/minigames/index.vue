<script setup>

/* responsibility */

// Lists the minigames
// with links to each game.


/* page */

definePageMeta({
  name: 'mini-games.list',
});


/* seo */

useHead({
  title: 'Minigames',
});

useSeoMeta({
  description: 'Tiny arcade games in the browser. First up: Runned Over. Dodge or become a pancake.',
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
          'name': 'Minigames',
          'item': 'https://khoshghadam.com/minigames',
        },
      ],
    },
    {
      '@type': 'CollectionPage',
      'name': 'Minigames',
      'description': 'Tiny arcade games in the browser. First up: Runned Over. Dodge or become a pancake.',
      'url': 'https://khoshghadam.com/minigames',
      'mainEntity': {
        '@type': 'ItemList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Runned Over',
            'url': 'https://khoshghadam.com/minigames/runned-over',
          },
        ],
      },
    },
  ],
});


/* games */

const games = [
  {
    pito: 'game-controller',
    name: 'Runned Over',
    to: {
      name: 'mini-games.runned-over',
    },
  },
];

</script>


<template>
  <window-base pito="game-controller" title="Minigames">
    <entries-table :items="games" />
  </window-base>
</template>
