<script setup>

/* responsibility */

// Shows Yoones's resume window
// with contact links and skill highlights.


/* page */

definePageMeta({
  name: 'static-content.resume',
});


/* seo */

useHead({
  title: 'Who Am I? Yoones Resume',
});

useSeoMeta({
  description: 'I am a FullStack Platform Developer of 13 years who likes to create. Let\'s create the future together.',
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
          'name': 'Who Am I?',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com/who-am-i',
            'name': 'Who Am I?',
          },
        },
      ],
    },
    {
      '@type': 'ProfilePage',
      'name': 'Who Am I? Yoones Resume',
      'url': 'https://khoshghadam.com/who-am-i',
      'mainEntity': {
        '@type': 'Person',
        'name': 'Yoones Khoshghadam',
        'jobTitle': 'FullStack Platform Developer',
        'url': 'https://khoshghadam.com',
        'sameAs': [
          'https://github.com/yooneskh',
          'https://twitter.com/yooneskh',
        ],
      },
    },
  ],
});

</script>


<template>
  <window-base pito="my-documents" title="Who Am I?">

    <h1 class="text-4xl font-bold px-3 my-3">
      Hello, I am Yoones.
    </h1>

    <p class="px-3 my-3">

      I am a

      <strong>
        FullStack Platform Developer
      </strong>

      of

      <strong>
        13 years
      </strong>

      who likes to create. Let's create the future together.

    </p>

    <p class="px-3 my-3">

      Contact me at

      <strong>
        yooneskh[at]gmail[dot]com
      </strong>

      or

      <nuxt-link class="underline text-blue-500" to="https://github.com/yooneskh" target="_blank">
        github
      </nuxt-link>

      or

      <nuxt-link class="underline text-blue-500" to="https://twitter.com/yooneskh" target="_blank">
        twitter
      </nuxt-link>.

    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Important Bits
    </p>

    <ol class="list-disc px-8 my-3">
      <li>

        Expert in Web Frontend

        <ol class="list-disc px-4 my-1">

          <li>

            <strong>
              JavaScript
            </strong>

            (9 years),

            <strong>
              TypeScript
            </strong>

            (5 years)

          </li>

          <li>

            <strong>
              React.js
            </strong>

            (7 years) +

            <strong>
              Next.js
            </strong>

            (3 years)

          </li>

          <li>

            <strong>
              Vue.js
            </strong>

            (7 years) +

            <strong>
              Nuxt.js
            </strong>

            (4 years)

          </li>

          <li>

            <strong>
              HTML
            </strong>

            (9 years) +

            <strong>
              CSS
            </strong>

            (9 years)

          </li>

        </ol>

      </li>
    </ol>

    <ol class="list-disc px-8 my-3">
      <li>

        Expert in Web Backend

        <ol class="list-disc px-4 my-1">

          <li>

            <strong>
              Node.js
            </strong>

            (6 years),

            <strong>
              Bun
            </strong>

          </li>

          <li>

            <strong>
              MongoDB
            </strong>,

            <strong>
              PostgreSQL
            </strong>

          </li>

        </ol>

      </li>
    </ol>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      More Bits
    </p>

    <ol class="list-disc px-8 my-3">
      <li>

        Infrastructure

        <ol class="list-disc px-4 my-1">
          <li>

            <strong>
              Cloudflare
            </strong>,

            <strong>
              AWS
            </strong>,

            <strong>
              VPS
            </strong>

          </li>
        </ol>

      </li>
    </ol>

    <ol class="list-disc px-8 my-3">
      <li>

        Testing

        <ol class="list-disc px-4 my-1">

          <li>
            Unit Testing: Vitest, Jest
          </li>

          <li>
            E2E Testing: Playwright, Cypress
          </li>

        </ol>

      </li>
    </ol>

    <ol class="list-disc px-8 my-3">
      <li>

        Expertise

        <ol class="list-disc px-4 my-1">

          <li>
            Domain Driven Design (DDD)
          </li>

          <li>
            Legacy code maintenance and migration
          </li>

          <li>
            Team Lead (4 Years)
          </li>

        </ol>

      </li>
    </ol>

    <ol class="list-disc px-8 my-3">
      <li>

        Education

        <ol class="list-disc px-4 my-1">

          <li>
            Masters in Computer Science (Ranked 1st in University)
          </li>

          <li>
            Bachelors in Computer Science (Ranked 2nd in University)
          </li>

          <li>
            4th team in national ACM programming contest
          </li>

        </ol>

      </li>
    </ol>

  </window-base>
</template>
