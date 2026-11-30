<script setup>

/* responsibility */

// Renders a selectable list of icon entries
// as a name table with optional extra columns.


/* interface */

const props = defineProps({
  items: Array,
  columns: {
    type: Array,
    default: () => [],
  },
});


/* table */

const selectedName = ref();


function isRowSelected(item) {
  return selectedName.value === item.name;
}

function handleRowSelect(item) {
  selectedName.value = item.name;
}

</script>


<template>
  <table class="w-full text-sm">

    <thead>
      <tr>

        <th class="text-start font-medium px-2 py-1 border-b border-default bg-elevated">
          Name
        </th>

        <template v-for="column in props.columns" :key="column.id">
          <th class="text-start font-medium px-2 py-1 border-b border-default bg-elevated">
            {{ column.header }}
          </th>
        </template>

      </tr>
    </thead>

    <tbody>
      <template v-for="item in props.items" :key="item.name">
        <tr class="cursor-pointer select-none" :class="isRowSelected(item) ? 'bg-primary text-inverted' : 'hover:bg-primary/50'" @click="handleRowSelect(item)">

          <td class="p-0 align-top">

            <template v-if="item.to">
              <nuxt-link class="flex items-center gap-2 w-full px-2 py-1 min-w-0" :to="item.to">

                <img
                  :src="`/pitos/${item.pito}.png`"
                  class="size-4 shrink-0"
                />

                <span class="truncate">
                  {{ item.name }}
                </span>

              </nuxt-link>
            </template>

            <template v-else>
              <div class="flex items-center gap-2 w-full px-2 py-1 min-w-0">

                <img
                  :src="`/pitos/${item.pito}.png`"
                  class="size-4 shrink-0"
                />

                <span class="truncate">
                  {{ item.name }}
                </span>

              </div>
            </template>

          </td>

          <template v-for="column in props.columns" :key="column.id">
            <td class="px-2 py-1 align-top">
              <slot :name="column.id" :item="item">
                <span class="whitespace-normal">
                  {{ item[column.id] }}
                </span>
              </slot>
            </td>
          </template>

        </tr>
      </template>
    </tbody>

  </table>
</template>
