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
  description: 'Tiny arcade games in the browser. Runned Over, Minesweeper, Last Lamp, and Reversi.',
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
          'name': 'Minigames',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com/minigames',
            'name': 'Minigames',
          },
        },
      ],
    },
    {
      '@type': 'CollectionPage',
      'name': 'Minigames',
      'description': 'Tiny arcade games in the browser. Runned Over, Minesweeper, Last Lamp, and Reversi.',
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
          {
            '@type': 'ListItem',
            'position': 2,
            'name': 'Minesweeper',
            'url': 'https://khoshghadam.com/minigames/minesweeper',
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'name': 'Last Lamp',
            'url': 'https://khoshghadam.com/minigames/last-lamp',
          },
          {
            '@type': 'ListItem',
            'position': 4,
            'name': 'Reversi',
            'url': 'https://khoshghadam.com/minigames/reversi',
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
  {
    pito: 'game-controller',
    name: 'Minesweeper',
    to: {
      name: 'mini-games.minesweeper',
    },
  },
  {
    pito: 'game-controller',
    name: 'Last Lamp',
    to: {
      name: 'mini-games.last-lamp',
    },
  },
  {
    pito: 'game-controller',
    name: 'Reversi',
    to: {
      name: 'mini-games.reversi',
    },
  },
];

</script>


<template>
  <window-base pito="game-controller" title="Minigames">
    <entries-table :items="games" />
  </window-base>
</template>
