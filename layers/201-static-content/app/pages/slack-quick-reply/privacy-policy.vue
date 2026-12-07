<script setup>

/* responsibility */

// Shows the privacy policy
// of the Slack Quick Reply Chrome extension.


/* page */

definePageMeta({
  name: 'static-content.slack-quick-reply.privacy-policy',
});


/* seo */

useHead({
  title: 'Privacy Policy - Slack Quick Reply',
});

useSeoMeta({
  description: 'Privacy policy for Slack Quick Reply, a Chrome extension that quotes Slack messages into the composer without collecting personal information.',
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
          'name': 'Privacy Policy',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com/slack-quick-reply/privacy-policy',
            'name': 'Privacy Policy',
          },
        },
      ],
    },
    {
      '@type': 'WebPage',
      'name': 'Privacy Policy - Slack Quick Reply',
      'description': 'Privacy policy for Slack Quick Reply, a Chrome extension that quotes Slack messages into the composer without collecting personal information.',
      'url': 'https://khoshghadam.com/slack-quick-reply/privacy-policy',
    },
  ],
});

</script>


<template>
  <window-base pito="briefcase" title="Privacy Policy">

    <h1 class="text-4xl font-bold px-3 my-3">
      Privacy Policy
    </h1>

    <p class="px-3 my-3">

      <strong>
        Slack Quick Reply
      </strong>

      is a Chrome extension that adds a Quick Reply button to the quick action toolbar on Slack messages. When you click it, the extension copies the content of that message into the Slack message composer, formatted as a blockquote, so you can reply in context.

    </p>

    <p class="px-3 my-3">

      This Privacy Policy describes how Slack Quick Reply handles information when you use the extension. It is written to comply with the

      <nuxt-link class="underline text-blue-500" to="https://developer.chrome.com/docs/webstore/program-policies#userdata" target="_blank">
        Chrome Web Store User Data Policy
      </nuxt-link>,

      including its disclosure, handling, and Limited Use requirements.

    </p>

    <p class="px-3 my-3">

      <strong>
        Effective date:
      </strong>

      July 11, 2026

      <br />

      <strong>
        Last updated:
      </strong>

      July 11, 2026

    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Summary
    </p>

    <ol class="list-disc px-8 my-3">

      <li>

        Slack Quick Reply does

        <strong>
          not
        </strong>

        collect, store, sell, rent, or share your personal information with the developer or any third party.

      </li>

      <li>

        Slack Quick Reply does

        <strong>
          not
        </strong>

        transmit any data to external servers operated by the developer.

      </li>

      <li>

        Slack Quick Reply does

        <strong>
          not
        </strong>

        use analytics, advertising, tracking, profiling, or monetization of user data.

      </li>

      <li>

        The extension only reads Slack message content

        <strong>
          locally in your browser
        </strong>,

        at the moment you click Quick Reply, solely to place that content into the Slack composer as a blockquote.

      </li>

      <li>
        All processing happens entirely on your device inside the Slack web page. No message content leaves your browser through this extension.
      </li>

    </ol>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Developer
    </p>

    <p class="px-3 my-3">

      Slack Quick Reply is developed and published by

      <strong>
        Yoones Khoshghadam
      </strong>.

    </p>

    <p class="px-3 my-3">

      If you have questions about this Privacy Policy or the extension, contact me at

      <strong>
        yooneskh[at]gmail[dot]com
      </strong>

      or via

      <nuxt-link class="underline text-blue-500" to="https://github.com/yooneskh" target="_blank">
        GitHub
      </nuxt-link>.

    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      What Slack Quick Reply Does
    </p>

    <p class="px-3 my-3">
      Slack Quick Reply provides one user-facing feature:
    </p>

    <ol class="list-disc px-8 my-3">

      <li>

        It adds a

        <strong>
          Quick Reply
        </strong>

        button to the quick action toolbar on Slack messages.

      </li>

      <li>
        When you click that button, the extension reads the visible text content of the selected Slack message from the page you are viewing.
      </li>

      <li>
        It inserts that content into the Slack message composer as a blockquote so you can write your reply.
      </li>

    </ol>

    <p class="px-3 my-3">
      The extension does nothing else. It does not modify Slack messages, read your inbox in the background, monitor your browsing, or operate when you are not actively using the Quick Reply button.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Information the Extension Encounters
    </p>

    <p class="px-3 my-3">

      Under the Chrome Web Store User Data Policy, "handling" user data includes reading or clipping content from a website. Slack Quick Reply therefore encounters the following information

      <strong>
        only when you click Quick Reply
      </strong>:

    </p>

    <ol class="list-disc px-8 my-3">

      <li>

        <strong>
          Slack message content
        </strong>

        — the text of the Slack message you chose to reply to, as displayed on the Slack web page.

      </li>

      <li>

        <strong>
          Page context on slack.com
        </strong>

        — the minimum DOM access needed to locate the selected message, open or focus the composer, and insert the blockquoted text.

      </li>

    </ol>

    <p class="px-3 my-3">
      Depending on the Slack message you reply to, that content may include information that Slack itself displays to you, such as usernames, channel names, timestamps, links, or other text contained in the message. Slack Quick Reply does not independently identify you and does not request your Slack account credentials.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      What We Collect
    </p>

    <p class="px-3 my-3">
      <strong>
        We do not collect any information.
      </strong>
    </p>

    <p class="px-3 my-3">
      Slack Quick Reply does not gather, log, index, or persist any of the following:
    </p>

    <ol class="list-disc px-8 my-3">

      <li>
        Personally identifiable information
      </li>

      <li>
        Slack account details, authentication tokens, cookies, or passwords
      </li>

      <li>
        Message content after the Quick Reply action completes
      </li>

      <li>
        Web browsing activity outside the single Slack message interaction
      </li>

      <li>
        Usage analytics, crash reports, diagnostics, or telemetry sent to the developer
      </li>

      <li>
        Financial, payment, or health information
      </li>

      <li>
        Location data
      </li>

    </ol>

    <p class="px-3 my-3">
      The extension does not maintain a database, account system, or cloud backend for user data.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      How Information Is Used
    </p>

    <p class="px-3 my-3">
      Message content is used for one purpose only:
    </p>

    <ol class="list-disc px-8 my-3">
      <li>
        To populate the Slack composer with a blockquote of the message you selected, so you can reply in context.
      </li>
    </ol>

    <p class="px-3 my-3">
      That use is:
    </p>

    <ol class="list-disc px-8 my-3">

      <li>

        <strong>
          Local
        </strong>

        — performed entirely in your browser on the Slack page you already have open.

      </li>

      <li>

        <strong>
          Immediate
        </strong>

        — the content is used only at the time you click Quick Reply.

      </li>

      <li>

        <strong>
          User-initiated
        </strong>

        — nothing happens unless you explicitly click the Quick Reply button.

      </li>

      <li>

        <strong>
          Single-purpose
        </strong>

        — limited to the Quick Reply feature described on the Chrome Web Store listing and in the extension interface.

      </li>

    </ol>

    <p class="px-3 my-3">
      We do not use encountered information for advertising, interest-based targeting, creditworthiness determination, market research, or any purpose unrelated to Quick Reply.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      How Information Is Stored
    </p>

    <p class="px-3 my-3">
      <strong>
        We do not store your information.
      </strong>
    </p>

    <p class="px-3 my-3">
      Slack Quick Reply does not save message content to:
    </p>

    <ol class="list-disc px-8 my-3">

      <li>
        Developer-controlled servers
      </li>

      <li>
        Chrome sync storage
      </li>

      <li>
        Local extension storage for later retrieval
      </li>

      <li>
        IndexedDB, cookies, or other persistent browser storage managed by the extension
      </li>

    </ol>

    <p class="px-3 my-3">
      After the blockquote is inserted into the Slack composer, the extension retains no copy of that message content.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      How Information Is Shared
    </p>

    <p class="px-3 my-3">
      <strong>
        We do not share, sell, rent, trade, or transfer your information to anyone.
      </strong>
    </p>

    <p class="px-3 my-3">
      Slack Quick Reply does not send data to:
    </p>

    <ol class="list-disc px-8 my-3">

      <li>
        The developer
      </li>

      <li>
        Analytics providers
      </li>

      <li>
        Advertising platforms or data brokers
      </li>

      <li>
        Affiliates, partners, or subprocessors
      </li>

      <li>
        Any third-party API or remote service
      </li>

    </ol>

    <p class="px-3 my-3">
      Because no user data is transmitted by this extension, there are no third parties that receive user data from Slack Quick Reply.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Permissions
    </p>

    <p class="px-3 my-3">
      Slack Quick Reply requests only the permissions necessary to provide Quick Reply on Slack's website. These may include:
    </p>

    <ol class="list-disc px-8 my-3">

      <li>

        <strong>
          Host access to slack.com
        </strong>

        — so the extension can run only on Slack pages where the Quick Reply feature is needed.

      </li>

      <li>

        <strong>
          Content script access to the Slack page DOM
        </strong>

        — so the extension can add the Quick Reply button, read the selected message text, and insert the blockquote into the composer.

      </li>

    </ol>

    <p class="px-3 my-3">
      The extension follows the Chrome Web Store minimum permission principle: it does not request broader access than required for this single feature, and it does not request permissions for unrelated future functionality.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Limited Use Disclosure
    </p>

    <p class="px-3 my-3">

      Slack Quick Reply's use of information received from Slack pages adheres to the

      <nuxt-link class="underline text-blue-500" to="https://developer.chrome.com/docs/webstore/program-policies#userdata" target="_blank">
        Chrome Web Store User Data Policy
      </nuxt-link>,

      including the

      <nuxt-link class="underline text-blue-500" to="https://developer.chrome.com/docs/webstore/program-policies/limited-use" target="_blank">
        Limited Use requirements
      </nuxt-link>.

    </p>

    <p class="px-3 my-3">
      Specifically:
    </p>

    <ol class="list-disc px-8 my-3">

      <li>

        <strong>
          Allowed use
        </strong>

        — Any message content accessed by the extension is used only to provide the Quick Reply user-facing feature.

      </li>

      <li>

        <strong>
          Allowed transfer
        </strong>

        — No user data is transferred to third parties. Because the extension does not transmit user data off your device, no transfers occur.

      </li>

      <li>

        <strong>
          Prohibited advertising
        </strong>

        — User data is not used for ads, retargeting, interest-based advertising, or any form of monetization.

      </li>

      <li>

        <strong>
          Prohibited human access
        </strong>

        — No human reads user data, because the developer does not receive, store, or have access to any user data from the extension.

      </li>

    </ol>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Security
    </p>

    <p class="px-3 my-3">
      Because Slack Quick Reply does not collect, store, or transmit user data to developer-controlled systems, there is no developer-side database or server infrastructure that could expose your information.
    </p>

    <p class="px-3 my-3">
      All interaction occurs locally within your browser session on Slack. You remain subject to Slack's own security practices and policies for data handled by the Slack application itself.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Your Choices and Control
    </p>

    <p class="px-3 my-3">
      You are always in control of whether the extension accesses a message:
    </p>

    <ol class="list-disc px-8 my-3">

      <li>

        The extension only reads message content when you click

        <strong>
          Quick Reply
        </strong>.

      </li>

      <li>
        You can stop using the extension at any time by disabling or uninstalling it from Chrome.
      </li>

      <li>
        Because the extension does not store user data, there is no developer-held account data for you to access, modify, or delete.
      </li>

    </ol>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Children's Privacy
    </p>

    <p class="px-3 my-3">
      Slack Quick Reply is not directed at children under the age of 13, and the developer does not knowingly collect personal information from anyone, including children.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Third-Party Services
    </p>

    <p class="px-3 my-3">
      Slack Quick Reply operates on Slack's website. Slack is a third-party service with its own terms and privacy practices. This Privacy Policy applies only to Slack Quick Reply and not to Slack, Google Chrome, or any other third-party service.
    </p>

    <p class="px-3 my-3">

      Publishing and distribution of the extension through the Chrome Web Store are governed by Google's policies and the

      <nuxt-link class="underline text-blue-500" to="https://policies.google.com/privacy" target="_blank">
        Google Privacy Policy
      </nuxt-link>

      for data that Google collects from developers and users in connection with the store. Slack Quick Reply does not share extension user data with Google.

    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      International Users
    </p>

    <p class="px-3 my-3">
      Slack Quick Reply is available to users worldwide. Because the extension processes data only locally on your device and does not transfer personal information to the developer, it does not intentionally export your data to the developer's systems.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Changes to This Privacy Policy
    </p>

    <p class="px-3 my-3">
      This Privacy Policy may be updated from time to time. When it is, the "Last updated" date at the top of this page will be revised. Material changes will also be reflected in the Chrome Web Store listing where appropriate.
    </p>

    <p class="px-3 my-3">
      Continued use of Slack Quick Reply after an update means you accept the revised policy. If you do not agree with a change, you should stop using the extension and uninstall it.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Legal Compliance
    </p>

    <p class="px-3 my-3">
      Slack Quick Reply is designed to comply with applicable privacy laws and the Chrome Web Store Developer Program Policies. If a future version of the extension changes how data is handled, this Privacy Policy and the Chrome Web Store privacy disclosures will be updated before or at the time of that change.
    </p>

    <hr />

    <p class="text-2xl font-medium px-3 my-3">
      Contact
    </p>

    <p class="px-3 my-3">
      For privacy questions, requests, or concerns about Slack Quick Reply, contact:
    </p>

    <p class="px-3 my-3">

      <strong>
        Yoones Khoshghadam
      </strong>

      <br />

      Email:

      <strong>
        yooneskh[at]gmail[dot]com
      </strong>

      <br />

      GitHub:

      <nuxt-link class="underline text-blue-500" to="https://github.com/yooneskh" target="_blank">
        github.com/yooneskh
      </nuxt-link>

    </p>

  </window-base>
</template>
