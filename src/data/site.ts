// The only copy source for the site. Wording and facts come from the owner's teaser
// (.agents/source-teaser.md). Rules: AGENTS.md and DESIGN.md (Voice). Nothing is invented;
// anything missing is written [NEED: ...] and stays visible until the owner supplies it.

const sampleBookingNumber = 'A17';

export const site = {
  name: 'Kontorship',
  url: 'https://kontorship.com',
  title: 'Kontorship. A buying alliance for independent freight forwarders.',
  description:
    'Kontorship is a buying alliance for independent freight forwarders. Pool your volume and buy ocean freight like a global player, while staying independent.',
  ogAlt: 'The Kontorship wordmark above a modern container vessel under a clear northern sky as morning sun catches its containers.',
  cta: 'Apply for a founding seat',
  a11y: { skip: 'Skip to content', home: 'Kontorship, front page', nav: 'Sections' },
  back: 'Back to the front page',

  // The three wayfinding links of DESIGN.md (Nav). They arrive once the hero's actions have left.
  nav: [
    { label: 'How it works', href: '/#how' },
    { label: 'The name', href: '/#name' },
    { label: 'Joining', href: '/#joining' },
  ],

  hero: {
    // One sentence per line block.
    h1: ['Buy like a global player.', 'Stay independent.'],
    lead: 'Kontorship is a buying alliance for independent freight forwarders.',
    // The teaser's alt text for the hero picture. It goes on the dusk take; the lit take is alt="".
    alt: 'A modern mainline container ship under a clear sky, its deck stacked with containers in many colours, one for each member.',
    secondary: { label: 'How it works', href: '#how' },
    launch: 'Launching early 2027 with founding members from across Europe.',
    figure: 'One sheet, held on four posts',
  },

  problem: {
    label: 'The challenge',
    h2: ['You do the hard work.', 'But you buy alone.'],
    lead: 'Independent forwarders know their customers by name and know their local market. They solve the challenges the big players send to a call centre. That is their strength.',
    heads: ['Term', 'What happens when you buy alone'],
    pains: [
      { id: 'rates', term: 'Rates', text: 'Your rates follow your volume, and your volume is small.' },
      { id: 'space', term: 'Space', text: 'When the market gets tight, your boxes are the first to be rolled.', rolled: true },
      { id: 'cash', term: 'Cash', text: 'Carriers want their money up front. Your customers pay weeks later.' },
      { id: 'people', term: 'Partners', text: 'Reliable partners abroad take years to find.' },
    ],
    kicker: ['The global forwarders don’t face these challenges, because they have scale.', 'Until now, the only way to get that scale was to sell your company.'],
  },

  how: {
    label: 'How it works',
    gainsLabel: 'Member gains',
    h2: ['Pool your volume.', 'Buy as one.'],
    lead: [
      'Members pool their volume and buy ocean freight as one: better rates, reliable space and time to pay.',
      'You keep your company, your brand and your customers.',
    ],
  },

  buyingPool: {
    controls: 'Explore how the buying pool works',
    rest: 'Members pool bookings for carrier terms.',
    ownership: 'Each forwarder keeps its customers.',
    portalLink: 'See this booking in the portal',
    diagram: {
      booking: 'Your booking',
      dragHint: 'Drag onto the ship',
      route: 'Asia to Europe, FCL',
      terms: 'Carrier terms',
      shared: 'Pooled volume',
      negotiation: 'Bought for all members',
      ledger: 'Customer ledger',
      owner: 'Your company',
      retained: 'Stays with you',
    },
    parts: {
      booking: {
        label: 'View booking',
        note: 'Pool this full-container booking to follow it into the member portal.',
      },
      pool: {
        label: 'Pool booking',
        note: 'A dedicated procurement team buys ocean freight for all members.',
      },
      customers: {
        label: 'View ledger',
      },
    },
  },

  gains: [
    { id: 'rates', term: 'Rates', title: 'Better rates', text: 'Competitive FCL rates from Asia to Europe, bought for all members by a dedicated procurement team in Asia.', condition: '' },
    { id: 'space', term: 'Space', title: 'Space when it counts', text: 'Committed volume gives us standing with the carriers, so your boxes move when the market is tight.', condition: '' },
    { id: 'cash', term: 'Cash', title: 'Time to pay', text: 'Credit-insured payment terms on alliance bookings, so you don’t fund your customers’ terms yourself.', condition: 'Subject to credit approval.' },
    { id: 'people', term: 'People', title: 'People you trust', text: 'Vetted members, shared trading standards and a yearly member meeting where owners meet in person.', condition: '' },
  ],

  portal: {
    label: 'Member portal',
    drawing: {
      figure: 'Explore the member portal', bookings: 'Your booked volume', invoice: 'Invoice',
      views: [
        { key: 'shipment', title: 'Shipments', alt: 'One container represents a member booking.' },
        { key: 'invoice', title: 'Invoices', alt: 'The booking and its invoice appear side by side.' },
        { key: 'volume', title: 'Booked volume', alt: 'Your teal container joins your other bookings to show your total booked volume.' },
      ],
    },
    lines: ['One member portal.', 'Book, manage and follow your shipments, invoices and booked volume in one place.', 'No new system to learn for your team.'],
  },

  lanes: {
    label: 'Where we start',
    heads: ['Lane', 'Status'],
    rows: [
      { lane: 'Asia to Europe, FCL', status: 'At launch', state: 'live' },
      { lane: 'Asia to North America', status: 'Next', state: 'next' },
      { lane: 'Air freight and more lanes', status: 'Later', state: 'later' },
    ],
  },

  not: {
    h2: 'What Kontorship is not',
    items: [
      { title: 'Not another network.', text: 'Keep the networks you are in. Kontorship is about buying together, not about replacing your partners.' },
      { title: 'Not a software company.', text: 'Technology helps, but the story is rates, space, cash flow and people.' },
      { title: 'Not a takeover.', text: 'You stay independent, keep your brand and own your customers.' },
    ],
  },

  story: {
    label: 'The name',
    h2: 'An old idea, rebuilt for today’s trade',
    // "Kontore" is set as a German word in the markup.
    story: { before: 'Seven hundred years ago, merchants in Northern Europe could not compete alone against the ones with the most ships. So they traded together, in the Hanseatic League. Abroad they had the ', term: 'Kontore', after: ', trading posts where members did business under the protection of the alliance.' },
    punch: { term: 'Kontor', after: ' plus ship, as in partnership.' },
    close: 'The same idea, for independent forwarders.',
    figure: 'The four Kontore',
    open: 'Let the square out',
    close2: 'Haul the square in',
    said: { open: 'The square, let out to the four posts: Bergen, Novgorod, Bruges and London.', part: 'The square, held on', closed: 'The square, hauled in.' },
  },

  who: {
    label: 'Who it is for',
    h2: 'Made for owner-led forwarders',
    text: 'Owners and managing directors of independent, small and mid-sized forwarders in Europe who import full containers from Asia. Members are vetted, follow shared trading standards and treat each other’s business with care.',
    marketsLabel: 'First markets',
    marketsPreview: 'Choose one to preview the application.',
    marketsApply: 'Choose one to start your application.',
    // value: the Country option the form opens with; empty means the country list is focused instead.
    markets: [
      { name: 'United Kingdom', value: 'United Kingdom' },
      { name: 'Germany', value: 'Germany' },
      { name: 'Netherlands', value: 'Netherlands' },
      { name: 'Nordics', value: '' },
      { name: 'Switzerland', value: 'Switzerland' },
    ],
  },

  joining: {
    label: 'How joining works',
    steps: [
      { title: 'Apply.', text: 'Tell us about your company and your volume from Asia.' },
      { title: 'We get to know you.', text: 'Every member is vetted. We check the fit, then meet you for an intro call.' },
      { title: 'Letter of intent.', text: 'A short letter so our procurement team can look at your lanes and volumes.' },
      { title: 'Member agreement.', text: 'You commit your volume and start booking through Kontorship.' },
    ],
  },

  apply: {
    label: 'Apply',
    h2: 'Founding seats for early 2027',
    lead: 'Founding seats are limited on each trade lane. Tell us about your company and we will call you to start the conversation.',
    note: 'No obligation. Applying only opens the talk.',
    // The teaser's preview note ("the form is not connected yet; nothing is sent"), set as two
    // sentences as DESIGN.md (The page, 10) writes it. First in the form while transport is 'none'.
    preview: 'Applications are not open here yet. Nothing is sent.',
    figure: 'Four required fields, four corners',
    previewCta: 'Preview the application',
    previewLead: 'Read through the questions about your company and the volume you ship from Asia.',
    previewFields: 'You can try the form with sample details.',
    previewReview: 'Review my answers',
    // The owner selected email drafts. The recipient becomes available after mailbox verification.
    transport: 'mailto' as 'none' | 'mailto' | 'endpoint',
    emailNote: 'You’ll review your application here, then send it from your email app.',
    emailFallback: 'Open the email draft and fill in your company details.',
    review: 'Review my application',
    draftTitle: 'Your application is ready to email.',
    endpoint: '',
    required: 'Required',
    optional: 'Optional',
    fields: {
      name: 'Full name',
      company: 'Company',
      email: 'Work email',
      country: 'Country',
      // The teaser's field name, whole (v2 shows it as the label; volumeHint is v1's split of it).
      volume: 'FCL volume from Asia to Europe in containers a month',
      volumeHint: 'Containers a month',
      message: 'Anything we should know',
    },
    countries: ['United Kingdom', 'Germany', 'Netherlands', 'Denmark', 'Norway', 'Sweden', 'Finland', 'Switzerland', 'Other'],
    volumes: ['Prefer to tell you on the call', 'Under 10', '10 to 50', '50 to 200', 'More than 200'],
    errors: {
      missing: 'Please fill in name, company, email and country.',
      email: 'Please check the email address.',
      fieldMissing: 'Missing.',
      fieldEmail: 'Check this address.',
    },
    subject: 'Founding seat application',
  },

  footer: {
    line: 'A buying alliance for independent freight forwarders.',
    legal: 'Legal notice and privacy',
    top: 'Back to the top',
    copyright: `© ${new Date().getFullYear()} Kontorship · kontorship.com`,
  },

  // Lines that are ours and not the teaser's. None adds a fact about the offer. Owner to approve each.
  ours: {
    problemRemark: 'Four of them. You know all four.',
    gainsRemark: 'The same four, the other way round.',
    joiningRemark: 'Four steps. No step five.',
    here: 'You are here.',
    stepOf: (n: number) => `Step ${n} of 4`,
    elsewhere: 'Based elsewhere: the country field has Other.',
    applyFrom: (market: string) => `Apply from ${market === 'Nordics' ? 'the Nordics' : market === 'Netherlands' ? 'the Netherlands' : market === 'United Kingdom' ? 'the United Kingdom' : market}`,
    formState: 'Not connected yet. This form sends nothing.',
    formLegend: 'Four required fields. Each one takes a corner.',
    nothingSent: 'Nothing was sent.',
    nothingSentBody: 'This form is not connected yet, so your application has not left this page. Here it is as plain text.',
    need: '[NEED: confirmed and tested mailbox for founding-seat applications]',
    copy: 'Copy the text',
    copied: 'Copied.',
    change: 'Change my answers',
    sendEmail: 'Open email draft',
    sentEmail: 'Press Send in your email app. If it didn’t open, copy your application.',
    sending: 'Sending',
    received: 'Application received.',
    receivedBody: 'The next call is ours to make.',
    failed: 'That did not go through. Your answers are still in the form.',
    colophon: 'Set in Switzer. No cookies. No tracking.',
    notFound: 'This page was rolled. The front page has space.',

    // ---- Added for v2 (DESIGN.md version 2). Owner to approve each. ----

    // The form (DESIGN.md, The page, 10). The empty choice of the Country field, and what a valid
    // application says while the form is not connected: DESIGN.md's two sentences, one per block.
    chooseCountry: 'Choose a country',
    notSent: ['Your answers are ready to copy.', 'Nothing was sent.'],

    // The owner approved the four impressions on 5 December. Each city and account is sourced
    // in the Sources table in copy.md. The material and its still share this text.
    cloth: {
      label: 'Four Kontore of the Hanseatic League. Placed by compass, not to scale.',
      league: 'Hanseatic League',
      postHint: 'Choose a city for its story.',
      kontore: [
        { id: 'bergen', name: 'Bergen', corner: 'nw', line: 'Bryggen, closed in 1754.' },
        { id: 'novgorod', name: 'Novgorod', corner: 'ne', line: 'The Peterhof, the first of the four.' },
        { id: 'london', name: 'London', corner: 'sw', line: 'The Steelyard, on the north bank of the Thames.' },
        { id: 'bruges', name: 'Bruges', corner: 'se', line: 'No enclave: its merchants lodged with local innkeepers.' },
      ],
    },

    alt: {
      door: 'One pristine container standing alone beneath a monumental automated gantry portal under a clear blue sky.',
      quay: 'A modern mainline container vessel moored beneath ship-to-shore cranes under a clear northern sky.',
      office: 'An executive oak desk beside tall glass windows overlooking a modern container terminal in clear morning light.',
      harbour: 'A golden-hour container terminal horizon across calm deep-navy harbour water under a clear sky.',
      buyingPool: 'A member’s booking fits into a shared vessel bay for carrier terms. The customer ledger stays with the forwarder.',
      letter: 'A blank cotton agreement sheet, fountain pen and glass carafe on a sunlit oak table overlooking a harbour channel.',
      berth: 'Clean mooring bollards along a sunlit container berth under a clear northern sky.',
    },
  },

  // Editorial copy for the /brand proof. The teaser governs the offer. The private
  // strategy is cleared here for the name and values. All working records are specimens.
  brand: {
    title: 'Brand',
    description: 'Why Kontorship uses a square k, deep maritime navy, signal gold and two typefaces for the work of buying ocean freight together.',
    socialAlt: 'The square k beside a working quay. Kontorship negotiates the carrier terms for the group. The forwarder keeps the customer account.',
    label: 'Brand',
    contents: 'Brand contents',
    nav: [
      { label: 'Logo', href: '#identity' },
      { label: 'Colours', href: '#colours' },
      { label: 'Type', href: '#typefaces' },
      { label: 'Marks', href: '#marks' },
      { label: 'Booking', href: '#membership' },
      { label: 'Name', href: '#history' },
      { label: 'Design reference', href: '#reference' },
      { label: 'Founding seats', href: '#founding' },
    ],
    // The cover strip and its gallery sheet (Collins' case-study strip).
    strip: { explore: 'Explore the gallery', gallery: 'Gallery', close: 'Close' },
    hero: {
      headline: 'One name for the buying desk.',
      lead: 'Kontorship is a buying alliance for freight forwarders, the firms that book space on ships. They pool bookings so we can negotiate rates. Each stays independent and keeps its name and customers.',
      origin: 'Medieval merchants traded grain for dried cod at Bergen’s ',
      originEnd: ', a shared trading post. We added “ship” from partnership because our members buy freight together.',
      plate: 'Who does what on an alliance booking',
      markAlt: 'The Kontorship k cut out of a square', quayAlt: 'A modern container vessel beneath white Megamax cranes under a clear blue sky.',
      carrier: 'Carrier terms', member: 'Customer account',
      carrierRole: 'Negotiates for the group', memberName: 'Your forwarding company', memberRole: 'Keeps the customer relationship',
      sample: `${sampleBookingNumber} is our sample booking number for one container.`,
      caption: 'See both copies',
    },
    booking: {
      title: 'Two copies of one booking',
      label: `Booking ${sampleBookingNumber}`,
      carrier: 'Carrier copy',
      carrierTitle: 'Rates and space',
      source: 'Your container',
      destination: 'Pooled volume',
      receipt: 'Booking received',
      route: 'One container from Asia to Europe',
      member: 'Member copy',
      memberTitle: 'Customer ledger',
      owner: 'Your forwarding company',
      account: 'Customer account',
      retained: 'Held by your company',
      pool: 'Pool this booking',
      reset: 'Reset booking',
      before: 'Ready to pool',
      pooling: 'Adding to the pool',
      returning: 'Returning booking',
      after: 'Included in pooled volume',
      announcement: 'The booking has joined the carrier volume. Your customer ledger stays with your company.',
      resetAnnouncement: 'The booking is back at the member desk. Your customer ledger stays with your company.',
    },
    agreement: {
      sheet: 'Carrier terms sheet',
      edition: 'Illustrative extract',
      titleLine: 'Asia to Europe',
      subline: 'Full container load',
      rows: [
        ['Rates', 'Group FCL rates negotiated by the buying team in Asia.'],
        ['Space', 'The desk negotiates space against the volume members commit.'],
        ['Payment', 'Credit-insured terms on alliance bookings. Subject to credit approval.'],
      ],
    },
    name: {
      title: 'Why Kontorship?',
      term: 'Kontor',
      source: 'The Hansa, Trading posts',
      url: 'https://www.hanse.org/en/the-medieval-hanseatic-league/die-kontore',
      today: 'The “ship” in our name comes from partnership. We vet every forwarder who joins. Members follow the same trading standards. Each puts its volume commitment in writing, so the buying desk can speak for them all when it sits down with a shipping line.',
      wool: 'The wool hangs from four pins, one for each of the historic trading posts.',
      // The story sheet's full story (owner, 10 Dec 2026: the sheet "is too short"). Every claim is
      // already sourced in copy.md's check table: the League and its Kontore, the four great ones
      // (never "the only four"), the Peterhof first and early 13th century, the Steelyard on the
      // Thames, Bryggen's grain and dried cod and its closing in 1754, Bruges lodging with
      // innkeepers who were also brokers. The last paragraph is the cleared name and today's
      // standards. Each paragraph is [before, German term, after]; the term goes in lang="de".
      full: [
        ['Seven hundred years ago, merchants in Northern Europe could not compete alone against the ones with the most ships. So they traded together, in the Hanseatic League. Abroad they had the ', 'Kontore', ', trading posts where members did business under the protection of the alliance.'],
        ['Four were the great ones. The Peterhof in Novgorod was the first, founded early in the 13th century. In London, at the Steelyard on the north bank of the Thames, merchants slept, stored their goods and met to do business under one roof at the Guildhall.', '', ''],
        ['At Bryggen in Bergen, merchants imported grain and exported dried cod. That ', 'Kontor', ' closed in 1754. Bruges was the exception. It had no enclave: its merchants lodged with local innkeepers, who also acted as their brokers.'],
        ['Our name is ', 'Kontor', ' plus ship, as in partnership. We vet every forwarder who joins. Members follow the same trading standards. Each puts its volume commitment in writing, so the buying desk can speak for them all when it sits down with a shipping line.'],
      ],
      sources: [
        { label: 'The Hansa, Trading posts', url: 'https://www.hanse.org/en/the-medieval-hanseatic-league/die-kontore' },
        { label: 'Wikipedia, Kontor', url: 'https://en.wikipedia.org/wiki/Kontor' },
        { label: 'Riksantikvaren, The context for Bryggen', url: 'https://riksantikvaren.no/content/uploads/2024/12/Application-of-the-CVI-to-Bryggen_final.pdf#page=28' },
      ],
      // The Name chapter's pill, opening the story sheet (Collins' "Read the full story"; plan
      // section 7: the one new interface label Proof B adds).
      more: 'Read the full story',
    },
    logoStory: {
      title: 'Why the logo looks this way',
      lead: 'Your customers already know your name. The buying desk needs a sign that every member can use alongside it. We kept two things from the founding proposal for that job.',
      initial: 'The initial', impression: 'The shared buying mark', pooledLine: 'Bought together',
      square: 'Why a k in a square',
      kIntro: 'The k is for ',
      kReason: ', the trading post behind our name. The square gives the letter a clear edge, even in the small space beside a booking number. The paper shows through the k, so any member can print the sign in one ink to mean “we bought this freight together”.',
      lower: 'Why lowercase',
      lowerReason: 'Read the line above as if you were talking to a customer. “We” is your firm. The lowercase name sits naturally after “with”, where you’d name a partner. The tall h and the tail of the p give it a shape you can still recognise in the middle of a sentence.',
      memberVoice: 'A line a member can use', sentence: 'We buy ocean\u00a0freight', with: 'with',
      letterLink: 'See the mark on a member’s letter',
    },
    paletteStory: {
      title: 'Why navy and amber',
      lead: 'You’ve sent a booking to the buying desk. Has it been counted? Look for the signal on the receipt. We paired deep ocean navy with crisp daylight paper and one warm point of gold for instant clarity.',
      harbourAlt: 'Morning sun breaks across a modern container vessel under a clear northern sky.',
      navy: 'Why harbour navy',
      navyUse: 'Deep maritime blue belongs to the buying desk. It fills the receipt on screen and sits behind the desk’s name on a printed terms sheet. Your customer ledger carries your company’s name in dark ink on crisp daylight paper.',
      lamp: 'Why amber',
      lampUse: 'A warm gold signal against deep blue catches your eye at once, even when it’s tiny. On the receipt it picks out “Booking received”. Those words tell you the desk has counted your container in the group’s volume.',
      issuer: 'Kontorship buying desk', specimen: 'Illustrative receipt',
      history: 'Booking history', sent: 'Booking sent', pending: 'Awaiting receipt',
      counted: 'Now counted in pooled volume', follow: 'Follow this booking into the group', back: 'Back to the colours',
    },
    typeStory: {
      title: 'Why we use two fonts',
      lead: 'Find “Asia to Europe” on the terms sheet, then on the invoice. The first time you’re picking the agreement for that lane. The second time you’re matching the container on the bill to the one you booked.',
      heading: 'Newsreader on the terms sheet',
      headingUse: 'Newsreader has broad letters with thick and fine strokes. Set large, “Asia to Europe” stands out from the rows underneath. You can pick out the agreement for your lane from across the desk.',
      record: 'Switzer on the invoice',
      recordUse: 'The booking slip and invoice use the same booking number. Switzer’s even strokes keep the letter and both digits clear at a small size, so accounts can match the bill to the container they booked.',
    },
    marksStory: {
      title: 'Why four posts?',
      lead: 'The Hanseatic League had four main trading posts abroad. There’s a pin for each on our wool cloth. We kept all four corners for the alliance. For one forwarder, we took a single corner and drew it larger so you can read it beside a booking number.',
      alliance: 'The alliance', member: 'One member',
      historyLabel: 'The four Hanseatic trading posts',
      groupRow: 'Alliance volume', groupEntry: 'All members’ committed bookings',
      memberRow: 'Your contribution',
      reading: 'The desk takes the alliance volume into its carrier talks. When you need to check which container your firm contributed, look for the single corner beside your booking number.',
    },
    identity: {
      title: 'The logo artwork',
      lead: 'The square and the lowercase name come from the original artwork. The spacing and minimum sizes below are proposed screen standards.',
      drawing: 'Construction and clear space',
      mark: 'The k-square',
      cut: 'A square of 1,600 units holds a k cut through to the ground. Its traced opening measures about 817 × 1,073 units.',
      width: '1,600 units',
      markSpace: 'Proposed clearance on each side is one quarter of the square.',
      wordmark: 'The wordmark',
      wordWidth: '4,944 × 904 units',
      wordRatio: 'The lowercase outline has a fixed width-to-height ratio of 5.47 to 1. Its descenders belong inside that measure.',
      wordSpace: 'Proposed clearance on each side is half the wordmark’s height.',
      actual: 'At working size',
      regular: '28 px square · 124 px wordmark',
      compact: '16 px square · 96 px wordmark',
      minimum: 'Proposed minimum on screen',
      normal: 'Page and document identification',
      misuse: 'Two misuses',
      squeezed: 'Compressed lettering',
      squeezedRule: 'Scale both axes together.',
      crowded: 'Names set too close',
      crowdedRule: 'Give each signature its own space.',
      memberLabel: 'Member',
    },
    colour: {
      title: 'Colour and contrast',
      lead: 'These readings come from the colours on this page.',
      paper: 'Daylight chalk', navy: 'Harbour navy', ink: 'Ink', amber: 'Signal gold',
      paperHex: '#FAF9F5', navyHex: '#0F2238', inkHex: '#14181F', amberHex: '#EC9F18',
      paperPair: 'Ink on paper', nightPair: 'Paper on navy', lampPair: 'Amber on navy',
      paperRatio: '16.89:1', nightRatio: '15.26:1', lampRatio: '7.30:1',
    },
    type: {
      title: 'Type and small marks',
      lead: 'Newsreader sets the heading on a letter or booking. Switzer sets the references and labels the reader looks up.',
      portal: 'Member portal', specimen: 'Illustrative record',
      check: 'Booking slip and invoice compared', field: 'Check', slip: 'Booking slip', billed: 'Invoice',
      display: 'Newsreader · heading', detail: 'Switzer · labels and records',
      views: [
        { label: 'Shipment', title: 'Shipment record', rows: {
          reference: ['Booking number', sampleBookingNumber], lane: ['Trade lane', 'Asia to Europe'], load: ['Load', 'One full container'],
        } },
        { label: 'Invoice', title: 'Member invoice', rows: {
          reference: ['Booking number', sampleBookingNumber], lane: ['Trade lane', 'Asia to Europe'], load: ['Freight billed', 'One full container'],
        } },
        { label: 'Booked volume', title: 'Booked volume', rows: {
          reference: ['Booking number', sampleBookingNumber], lane: ['Trade lane', 'Asia to Europe'], load: ['Volume counted', 'One full container'],
        } },
      ],
      marks: 'The four-post marks',
      marksCopy: 'The alliance and member marks sit beside booking entries. The other shapes identify a lane, freight on the move and stages of joining. These are the sizes you see beside a label.',
      smallCut: '12 px on paper', largeCut: '16 px on navy',
      signs: [
        { state: 'held', label: 'Alliance' }, { state: 'member', label: 'Member' },
        { state: 'thread', label: 'Lane' }, { state: 'moving', label: 'Moving freight' },
        { state: 'seat', label: 'Member seat' }, { state: 'applicant', label: 'Applicant' },
      ],
    },
    motion: {
      title: 'Only the booking moves.',
      lead: 'Follow the same box from the member desk into the group. The route ends level with its slot. When the box lands, a light and a written receipt confirm it. The customer copy holds its position throughout.',
      play: 'Play', pause: 'Pause', again: 'Replay', receipt: 'Carrier receipt',
      clips: [
        { title: 'Follow the volume', text: 'One box travels along one line to its place in the pool.' },
        { title: 'Acknowledge receipt', text: 'The destination takes the mark and the written status changes together.' },
      ],
      replay: 'Try the booking',
    },
    letter: {
      back: 'Back to the logo',
      specimen: 'Illustrative member letter',
      sender: 'Your forwarding company',
      subject: `Your booking ${sampleBookingNumber}`,
      body: 'We’ve booked your container from Asia to Europe. For sailing details, call your usual contact here and quote your booking number.',
      attribution: 'Ocean freight bought through',
    },
    print: {
      title: 'Printed matter',
      lead: 'The card introduces the alliance. The flyer invites forwarders to join it. The agreement shows who does what before they sign.',
      card: 'Business card',
      cardCaption: 'The k-square on navy. The alliance name and web address on warm paper.',
      flyer: 'Founding-seat flyer',
      flyerHeadline: ['Buy like a', 'global player.', 'Stay independent.'],
      flyerCaption: 'A folded invitation with Newsreader on the cover and the opening harbour photograph below it.',
      agreement: 'Membership agreement',
      agreementCaption: 'An A4 cover sets out both roles. Kontorship negotiates carrier terms. The forwarder keeps the customer relationship.',
      specimen: 'Layout specimen',
    },
    founding: {
      title: 'A name beside yours.',
      text: 'Your customer chose you to handle their freight, so we put your name first on the booking. The smaller Kontorship mark beside the booking number shows them you have the buying power of a whole group. If the sailing changes, they still call you.',
      preview: 'Founding seats for early 2027 are limited on each lane. The application is still in preview.',
      live: 'Founding seats for early 2027 are limited on each lane. An application opens the conversation.',
      // The last button on Brand (owner, 2026-12-08: "should be open kontorship website").
      website: 'Open the Kontorship website',
    },
    meeting: {
      title: 'The yearly meeting',
      lead: 'The owners behind the alliance meet face to face once a year.',
      caption: 'Concept image of a Kontorship member conference.',
      alt: 'A speaker at a Kontorship lectern speaks to an audience in a harbour-side conference room, with a navy programme in the foreground.',
    },
    reference: {
      label: 'Design reference',
      detail: 'Logo artwork, colours, type, motion and print',
    },
  },

  // Rendered only when live is true: the owner confirms the mailbox first (AGENTS.md, Go-live step 5).
  contact: { email: 'partnership@kontorship.com', live: false },

  // The password page in front of the whole site while it is being finished (owner, 2026-12-07).
  // Built only when the deploy has a password (astro.config.mjs, scripts/gate.mjs).
  gate: {
    title: 'Kontorship',
    heading: 'Not open yet.',
    line: 'Enter the password to see the site.',
    label: 'Password',
    submit: 'Enter',
    opening: 'Opening',
    wrong: 'That is not the password.',
    missing: 'Enter the password first.',
    unsupported: 'This browser cannot open the preview. Try a recent Chrome, Safari, Firefox or Edge.',
    noScript: 'The preview needs JavaScript to open.',
  },

  notFound: {
    title: 'Page not found',
    heading: { before: 'No ', term: 'Kontor', after: ' at this address.' },
    // DESIGN.md (404) and copy.md (404, Line); sourced in copy.md: "four major kontors".
    line: 'The Hanseatic League kept four great ones. This page was never among them.',
    here: 'this address',
  },
  legal: {
    title: 'Legal notice and privacy',
    description: 'Legal notice and privacy information for kontorship.com.',
    headings: { notice: 'Legal notice', privacy: 'Privacy' },
    operator: '[NEED: legal operator name, address, register entry, contact]',
    privacy: '[NEED: privacy notice text]',
    facts: 'This site sets no cookies, runs no analytics and loads nothing from third parties. Its fonts are served from this domain.',
  },
} as const;

export const applicationOpen = site.apply.transport === 'mailto' && site.contact.live && Boolean(site.contact.email);
export const applicationCta = applicationOpen ? site.cta : site.apply.previewCta;
export const legalReady = [site.legal.operator, site.legal.privacy]
  .every(text => text.trim() && !text.includes('[NEED:'));

// ---- The three stages of the sheet. Units are the stage's own; x grows right, y grows down.
// Corners run clockwise from top left, and each post takes the corner at the same index.

export interface Stage {
  width: number;
  height: number;
  square: { x: number; y: number; size: number };
  posts: { id: string; label: string; x: number; y: number; href?: string }[];
  /** Where the k sits on the sheet once it is let out: its centre across the sheet (0 to 1). */
  kAt: number;
}

// The four principal Kontore of the Hanseatic League, at their real positions (Novgorod and Bruges
// are approximate sites). Source: https://en.wikipedia.org/wiki/Kontor ; coordinates from the
// Steelyard, Bryggen and Peterhof (Novgorod) articles, Bruges city centre.
const kontore = [
  { id: 'bergen', label: 'Bergen', lat: 60.397, lon: 5.323 },
  { id: 'novgorod', label: 'Novgorod', lat: 58.52, lon: 31.28 },
  { id: 'bruges', label: 'Bruges', lat: 51.209, lon: 3.225 },
  { id: 'london', label: 'London', lat: 51.511, lon: -0.091 },
];
// Equirectangular projection at 56 N, scaled so the figure is 1000 units wide.
const K = Math.cos((56 * Math.PI) / 180);
const xs = kontore.map((k) => k.lon * K);
const x0 = Math.min(...xs);
const yMax = Math.max(...kontore.map((k) => k.lat));
const scale = 1000 / (Math.max(...xs) - x0);
const round = (n: number) => Math.round(n * 100) / 100;

export const stages: Record<'hero' | 'map' | 'form', Stage> = {
  // Held on the four gains. A composed quad, a little out of true on purpose: it is cloth, not a card.
  hero: {
    width: 1000,
    height: 400,
    square: { x: 400, y: 100, size: 200 },
    posts: [
      { id: 'rates', label: site.gains[0].title, x: 22, y: 46, href: '#gain-rates' },
      { id: 'space', label: site.gains[1].title, x: 978, y: 16, href: '#gain-space' },
      { id: 'cash', label: site.gains[2].title, x: 946, y: 384, href: '#gain-cash' },
      { id: 'people', label: site.gains[3].title, x: 58, y: 362, href: '#gain-people' },
    ],
    kAt: 0.5,
  },
  map: {
    width: 1000,
    height: round((yMax - Math.min(...kontore.map((k) => k.lat))) * scale),
    square: { x: 176, y: 56, size: 280 },
    posts: kontore.map((k, i) => ({ id: k.id, label: k.label, x: round((xs[i] - x0) * scale), y: round((yMax - k.lat) * scale) })),
    kAt: 0.5,
  },
  // Not places: a plain frame, chosen so every set of held corners lies open.
  form: {
    width: 1000,
    height: 640,
    square: { x: 350, y: 170, size: 300 },
    posts: [
      { id: 'name', label: site.apply.fields.name, x: 90, y: 44 },
      { id: 'company', label: site.apply.fields.company, x: 910, y: 44 },
      { id: 'email', label: site.apply.fields.email, x: 910, y: 596 },
      { id: 'country', label: site.apply.fields.country, x: 90, y: 596 },
    ],
    kAt: 0.5,
  },
};
