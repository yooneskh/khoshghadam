<script setup>

/* responsibility */

// Lists the flash card journeys
// with each journey's progress.


/* page */

definePageMeta({
  name: 'flash-cards.flash-card-journeys.list',
});


/* journeys */

const isUserAuthenticated = useIsUserAuthenticated();


const { data: availableJourneysData, pending: isAvailableJourneysPending } = useUFetch(
  '/api/flash-card-journeys/available',
);

const { data: journeyStatesData, pending: isJourneyStatesPending } = useUFetch(
  '/api/flash-card-journeys/mine',
  {
    enabled: isUserAuthenticated,
  },
);


const journeysData = computed(() => {
  return isUserAuthenticated.value ? journeyStatesData.value : availableJourneysData.value;
});

const isJourneysPending = computed(() => {
  return isAvailableJourneysPending.value || (isUserAuthenticated.value && isJourneyStatesPending.value);
});

const journeyEntries = computed(() => {
  return journeysData.value?.map(it => {
    return {
      pito: 'folder-opened',
      name: it.name,
      description: it.description,
      completed: it.completed,
      steps: it.steps,
      to: {
        name: 'flash-cards.flash-card-journeys.single',
        params: {
          journeySlug: it.slug,
        },
      },
    };
  });
});


/* seo */

useHead({
  title: 'Flash Card Journeys',
});

useSeoMeta({
  description: 'Follow structured flash card journeys to learn step by step.',
});

useJsonld(() => !journeysData.value ? null : {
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
        {
          '@type': 'ListItem',
          'position': 3,
          'name': 'Flash Card Journeys',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com/flash-card-journeys',
            'name': 'Flash Card Journeys',
          },
        },
      ],
    },
    {
      '@type': 'CollectionPage',
      'name': 'Flash Card Journeys',
      'description': 'Follow structured flash card journeys to learn step by step.',
      'url': 'https://khoshghadam.com/flash-card-journeys',
      'mainEntity': {
        '@type': 'ItemList',
        'itemListElement': journeysData.value.map((it, index) => {
          return {
            '@type': 'ListItem',
            'position': index + 1,
            'name': it.name,
            'url': `https://khoshghadam.com/flash-card-journeys/${it.slug}`,
          };
        }),
      },
    },
  ],
});

</script>


<template>
  <window-base pito="address-book" title="Flash Card Journeys" :loading="isJourneysPending">
    <entries-table
      :items="journeyEntries"
      :columns="[
        {
          id: 'description',
          header: 'Description',
        },
        {
          id: 'progress',
          header: 'Progress',
        },
      ]">
      <template #progress="{ item }">

        <template v-if="isUserAuthenticated && item.completed">
          <u-badge
            variant="subtle"
            color="success"
            icon="lucide:circle-check"
            label="Completed"
          />
        </template>

        <template v-else-if="isUserAuthenticated">
          <u-badge
            variant="subtle"
            icon="lucide:route"
            :label="`${item.steps.filter(it => it.completed).length} / ${item.steps.length}`"
          />
        </template>

        <template v-else>
          <u-badge
            variant="subtle"
            icon="lucide:route"
            :label="`${item.steps.length} steps`"
          />
        </template>

      </template>
    </entries-table>
  </window-base>
</template>
