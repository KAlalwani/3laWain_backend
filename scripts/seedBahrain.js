require("dotenv").config();

const bcrypt = require("bcrypt");
const crypto = require("crypto");
const mongoose = require("mongoose");

const User = require("../models/User");
const Event = require("../models/Event");
const Activity = require("../models/Activity");
const Location = require("../models/Location");
const Item = require("../models/Item");
const Comment = require("../models/Comment");
const Plan = require("../models/Plan");
const EventSave = require("../models/EventSave");
const EventStars = require("../models/EventStars");
const PlanSave = require("../models/PlanSave");
const PlanStars = require("../models/PlanStars");

const seedPassword = process.env.SEED_DEMO_PASSWORD;
const applyChanges = process.argv.includes("--apply");
const verifyOnly = process.argv.includes("--verify");
const allowRemote = process.argv.includes("--allow-remote");
const namespace = "3lawain:bahrain-events:2026";

function stableId(key) {
  const hex = crypto
    .createHash("sha256")
    .update(`${namespace}:${key}`)
    .digest("hex")
    .slice(0, 24);
  return new mongoose.Types.ObjectId(hex);
}

function date(value) {
  return new Date(`${value}T00:00:00.000Z`);
}

function id(kind, key) {
  return stableId(`${kind}:${key}`);
}

const userDefinitions = [
  { key: "visitor-01", username: "demo_bahrain_01" },
  { key: "visitor-02", username: "demo_bahrain_02" },
  { key: "visitor-03", username: "demo_bahrain_03" },
  { key: "visitor-04", username: "demo_bahrain_04" },
  { key: "visitor-05", username: "demo_bahrain_05" },
];

const locationDefinitions = [
  {
    key: "manama-souq",
    name: "Manama Souq, Manama",
    gps: "26.2337054, 50.5758069",
    instructions: [
      "Hawa Al Manama takes place across Manama Souq; follow the event's on-site signs.",
    ],
  },
  {
    key: "pearling-path",
    name: "Pearling Path, Muharraq",
    gps: "Pearling Path, Muharraq, Bahrain (venue varies by activity)",
    instructions: [
      "Muharraq Nights uses multiple Pearling Path venues. Check the individual program listing before travelling.",
    ],
  },
  {
    key: "pearling-waters",
    name: "Pearling Waters, Muharraq",
    gps: "Pearling Waters, Muharraq, Bahrain",
    instructions: ["Use the activity listing for the exact meeting point."],
  },
  {
    key: "al-hala-building",
    name: "Al Hala Building, Muharraq",
    gps: "Al Hala Building, Muharraq, Bahrain",
    instructions: ["Use the activity listing for the exact entrance."],
  },
  {
    key: "bahrain-international-circuit",
    name: "Bahrain International Circuit, Sakhir",
    gps: "26.0321332, 50.5108143",
    instructions: ["Follow the event signs from the circuit entrance."],
  },
  {
    key: "budaiya-botanical-garden",
    name: "Budaiya Botanical Garden, Budaiya",
    gps: "Budaiya Botanical Garden, Budaiya, Bahrain",
    instructions: [
      "The market is held at Budaiya Botanical Garden. A precise pin was not verified; search the venue name in your map app.",
    ],
  },
  {
    key: "the-avenues",
    name: "The Avenues Bahrain, Waterfront",
    gps: "26.2450548, 50.5847725",
    instructions: ["The Winter Village is on The Avenues Bahrain waterfront."],
  },
];

const itemDefinitions = [
  {
    key: "local-produce-box",
    name: "Seasonal local produce box",
    description:
      "Demo listing and sample price only; actual Farmers' Market produce and prices vary by vendor.",
    price: 2,
  },
  {
    key: "fresh-herbs",
    name: "Fresh local herbs",
    description:
      "Demo listing and sample price only; actual Farmers' Market produce and prices vary by vendor.",
    price: 0.5,
  },
  {
    key: "bahraini-dates",
    name: "Bahraini dates",
    description:
      "Demo listing and sample price only; actual Farmers' Market produce and prices vary by vendor.",
    price: 1.5,
  },
  {
    key: "local-honey",
    name: "Local honey jar",
    description:
      "Demo listing and sample price only; actual Farmers' Market products and prices vary by vendor.",
    price: 3,
  },
  {
    key: "bahraini-coffee",
    name: "Bahraini coffee",
    description:
      "Demo menu item and sample price only; not a confirmed event vendor or price.",
    price: 1,
  },
  {
    key: "traditional-sweets",
    name: "Traditional sweets",
    description:
      "Demo menu item and sample price only; not a confirmed event vendor or price.",
    price: 1.5,
  },
  {
    key: "winter-hot-drink",
    name: "Hot winter drink",
    description:
      "Demo menu item and sample price only; Winter Village vendors set their own menus and prices.",
    price: 1.5,
  },
  {
    key: "winter-snack",
    name: "Winter snack plate",
    description:
      "Demo menu item and sample price only; Winter Village vendors set their own menus and prices.",
    price: 2.5,
  },
];

const eventDefinitions = [
  {
    key: "hawa-al-manama",
    title: "Hawa Al Manama",
    description:
      "A cultural and heritage programme in Manama Souq, with performances and exhibitions. Bahrain Tourism lists the 2026-27 edition from 25 December 2026 to 23 January 2027, starting at 5 PM.",
    startDate: "2026-12-25",
    endDate: "2027-01-23",
    startTime: "17:00",
    endTime: "Closing time not published",
    price: 0,
    priceLabel: "Free entry",
    locationKeys: ["manama-souq"],
    activityKeys: [
      "hawa-performances",
      "hawa-heritage-exhibits",
      "hawa-souk-stalls",
    ],
    accommodations: [
      "Venue: Manama Souq.",
      "The listing gives a 5 PM start; closing hours may vary.",
      "Check the official event listing for programme updates.",
    ],
  },
  {
    key: "layali-al-muharraq",
    title: "Muharraq Nights (Layali Al Muharraq)",
    description:
      "A month-long programme across the Pearling Path, with music, heritage walks, food, crafts, art and workshops. The programme mixes free and ticketed activities; check the listing for each activity's schedule and admission.",
    startDate: "2026-12-01",
    endDate: "2026-12-30",
    startTime: "Varies by activity",
    endTime: "Varies by activity",
    price: 0,
    priceLabel: "Free and ticketed activities",
    locationKeys: ["pearling-path", "pearling-waters", "al-hala-building"],
    activityKeys: [
      "layali-sunset-walk",
      "layali-tales-walk",
      "layali-incense-workshop",
    ],
    accommodations: [
      "Programme dates: 1-30 December 2026.",
      "Some activities require tickets; this is not a single-price event.",
      "Confirm individual activity details before travelling.",
    ],
  },
  {
    key: "wen-w-bkm",
    title: "Wonder Festival by Wen W Bkm",
    description:
      "A ticketed festival at Bahrain International Circuit featuring more than 100 shops and businesses, food, fashion, live entertainment, art and children's activities. The listing gives 4 PM to midnight from 2–19 December 2026.",
    startDate: "2026-12-02",
    endDate: "2026-12-19",
    startTime: "16:00",
    endTime: "00:00",
    price: 1.65,
    priceLabel: "BHD 1.650 per entry",
    locationKeys: ["bahrain-international-circuit"],
    activityKeys: ["wen-market", "wen-live-art", "wen-family-programme"],
    accommodations: [
      "Listed entry price: BHD 1.650.",
      "Opening hours: 4 PM to midnight.",
      "The official listing notes fireworks on 16 December.",
    ],
  },
  {
    key: "farmers-market",
    title: "Bahrain Farmers' Market",
    description:
      "The 14th season is reported to open on 5 December 2026 at Budaiya Botanical Garden, with local farmers, fresh produce and family entertainment. The market runs on Saturdays; vendor availability and prices vary.",
    startDate: "2026-12-05",
    endDate: "2027-02-13",
    startTime: "Saturdays; hours not listed",
    endTime: "See the market's current listing",
    price: 0,
    priceLabel: "Admission price not stated",
    locationKeys: ["budaiya-botanical-garden"],
    activityKeys: [
      "farmers-produce-market",
      "farmers-family-day",
      "farmers-local-products",
    ],
    accommodations: [
      "Season opening: 5 December 2026.",
      "Reported weekly schedule: Saturdays.",
      "Vendor products and prices vary; no admission price was listed in the source.",
    ],
  },
  {
    key: "winter-village",
    title: "Winter Village at The Avenues Bahrain",
    description:
      "The Avenues Bahrain announced its third Winter Village at the waterfront, opening 5 November 2026 for three months, with food and beverage kiosks, carnival games and weekend entertainment.",
    startDate: "2026-11-05",
    endDate: "2027-02-05",
    startTime: "Hours not published",
    endTime: "Check the current mall listing",
    price: 0,
    priceLabel: "Admission price not stated; activities may cost extra",
    locationKeys: ["the-avenues"],
    activityKeys: [
      "winter-food-kiosks",
      "winter-carnival",
      "winter-weekend-entertainment",
    ],
    accommodations: [
      "The announced run is three months from 5 November 2026.",
      "Some games, food and beverage purchases may have separate charges.",
      "Confirm opening hours with The Avenues Bahrain before visiting.",
    ],
  },
];

const activityDefinitions = [
  {
    key: "hawa-performances",
    eventKey: "hawa-al-manama",
    name: "Cultural performances",
    startDate: "2026-12-25",
    endDate: "2027-01-23",
    startTime: "17:00",
    endTime: "Varies by performance",
    locationKey: "manama-souq",
    category: ["Culture", "Performances"],
    itemKeys: [],
  },
  {
    key: "hawa-heritage-exhibits",
    eventKey: "hawa-al-manama",
    name: "Heritage exhibitions",
    startDate: "2026-12-25",
    endDate: "2027-01-23",
    startTime: "17:00",
    endTime: "Varies by venue",
    locationKey: "manama-souq",
    category: ["Heritage", "Exhibitions"],
    itemKeys: [],
  },
  {
    key: "hawa-souk-stalls",
    eventKey: "hawa-al-manama",
    name: "Souq food and shopping",
    startDate: "2026-12-25",
    endDate: "2027-01-23",
    startTime: "17:00",
    endTime: "Varies by vendor",
    locationKey: "manama-souq",
    category: ["Food", "Shopping"],
    itemKeys: ["bahraini-coffee", "traditional-sweets"],
  },
  {
    key: "layali-sunset-walk",
    eventKey: "layali-al-muharraq",
    name: "A Walk Towards Sunset",
    startDate: "2026-12-04",
    endDate: "2026-12-04",
    startTime: "16:30",
    endTime: "18:00",
    locationKey: "pearling-waters",
    category: ["Heritage", "Walking tour"],
    itemKeys: [],
  },
  {
    key: "layali-tales-walk",
    eventKey: "layali-al-muharraq",
    name: "A Path of Tales",
    startDate: "2026-12-09",
    endDate: "2026-12-09",
    startTime: "17:00",
    endTime: "20:00",
    locationKey: "pearling-path",
    category: ["Heritage", "Walking tour"],
    itemKeys: [],
  },
  {
    key: "layali-incense-workshop",
    eventKey: "layali-al-muharraq",
    name: "Incense-making workshop",
    startDate: "2026-12-05",
    endDate: "2026-12-05",
    startTime: "19:00",
    endTime: "21:00",
    locationKey: "al-hala-building",
    category: ["Workshop", "Craft"],
    itemKeys: [],
  },
  {
    key: "wen-market",
    eventKey: "wen-w-bkm",
    name: "Festival market and food stalls",
    startDate: "2026-12-02",
    endDate: "2026-12-19",
    startTime: "16:00",
    endTime: "00:00",
    locationKey: "bahrain-international-circuit",
    category: ["Shopping", "Food"],
    itemKeys: ["bahraini-coffee", "traditional-sweets"],
  },
  {
    key: "wen-live-art",
    eventKey: "wen-w-bkm",
    name: "Live music and art",
    startDate: "2026-12-02",
    endDate: "2026-12-19",
    startTime: "16:00",
    endTime: "00:00",
    locationKey: "bahrain-international-circuit",
    category: ["Music", "Art"],
    itemKeys: [],
  },
  {
    key: "wen-family-programme",
    eventKey: "wen-w-bkm",
    name: "Children's activities and interactive theatre",
    startDate: "2026-12-02",
    endDate: "2026-12-19",
    startTime: "16:00",
    endTime: "00:00",
    locationKey: "bahrain-international-circuit",
    category: ["Family", "Theatre"],
    itemKeys: [],
  },
  {
    key: "farmers-produce-market",
    eventKey: "farmers-market",
    name: "Local farmers' produce stalls",
    startDate: "2026-12-05",
    endDate: "2027-02-13",
    startTime: "Saturdays; hours not listed",
    endTime: "See the market's current listing",
    locationKey: "budaiya-botanical-garden",
    category: ["Market", "Local produce"],
    itemKeys: [
      "local-produce-box",
      "fresh-herbs",
      "bahraini-dates",
      "local-honey",
    ],
  },
  {
    key: "farmers-family-day",
    eventKey: "farmers-market",
    name: "Family entertainment",
    startDate: "2026-12-05",
    endDate: "2026-12-05",
    startTime: "Hours not listed",
    endTime: "Check the opening-day programme",
    locationKey: "budaiya-botanical-garden",
    category: ["Family", "Entertainment"],
    itemKeys: [],
  },
  {
    key: "farmers-local-products",
    eventKey: "farmers-market",
    name: "Local products and seasonal crops",
    startDate: "2026-12-05",
    endDate: "2027-02-13",
    startTime: "Saturdays; hours not listed",
    endTime: "See the market's current listing",
    locationKey: "budaiya-botanical-garden",
    category: ["Local produce", "Shopping"],
    itemKeys: ["local-produce-box", "bahraini-dates"],
  },
  {
    key: "winter-food-kiosks",
    eventKey: "winter-village",
    name: "Food and beverage kiosks",
    startDate: "2026-11-05",
    endDate: "2027-02-05",
    startTime: "Hours not published",
    endTime: "Check the current mall listing",
    locationKey: "the-avenues",
    category: ["Food", "Winter"],
    itemKeys: ["winter-hot-drink", "winter-snack"],
  },
  {
    key: "winter-carnival",
    eventKey: "winter-village",
    name: "Carnival games",
    startDate: "2026-11-05",
    endDate: "2027-02-05",
    startTime: "Hours not published",
    endTime: "Check the current mall listing",
    locationKey: "the-avenues",
    category: ["Games", "Family"],
    itemKeys: [],
  },
  {
    key: "winter-weekend-entertainment",
    eventKey: "winter-village",
    name: "Weekend live entertainment",
    startDate: "2026-11-05",
    endDate: "2027-02-05",
    startTime: "Weekends; times not published",
    endTime: "Check the current mall listing",
    locationKey: "the-avenues",
    category: ["Entertainment", "Family"],
    itemKeys: [],
  },
];

const planDefinitions = [
  {
    key: "hawa-evening",
    eventKey: "hawa-al-manama",
    ownerKey: "visitor-01",
    activityKeys: ["hawa-heritage-exhibits", "hawa-performances"],
    descriptions: [
      "Demo plan: visit the heritage exhibitions first; confirm which venues are open.",
      "Demo plan: finish with an evening performance if one is scheduled.",
    ],
  },
  {
    key: "hawa-souk",
    eventKey: "hawa-al-manama",
    ownerKey: "visitor-02",
    activityKeys: ["hawa-souk-stalls", "hawa-performances"],
    descriptions: [
      "Demo plan: browse the souq and check vendor hours.",
      "Demo plan: leave time for a cultural performance.",
    ],
  },
  {
    key: "layali-walk",
    eventKey: "layali-al-muharraq",
    ownerKey: "visitor-03",
    activityKeys: ["layali-sunset-walk", "layali-tales-walk"],
    descriptions: [
      "Demo plan: book and attend the sunset walk on 4 December.",
      "Demo plan: return for the scheduled heritage walk on 9 December.",
    ],
  },
  {
    key: "layali-workshop",
    eventKey: "layali-al-muharraq",
    ownerKey: "visitor-04",
    activityKeys: ["layali-incense-workshop"],
    descriptions: [
      "Demo plan: check ticket availability and workshop requirements before travelling.",
    ],
  },
  {
    key: "wen-family",
    eventKey: "wen-w-bkm",
    ownerKey: "visitor-05",
    activityKeys: ["wen-market", "wen-family-programme"],
    descriptions: [
      "Demo plan: browse the market and food stalls.",
      "Demo plan: check the family programme and any age restrictions.",
    ],
  },
  {
    key: "wen-evening",
    eventKey: "wen-w-bkm",
    ownerKey: "visitor-01",
    activityKeys: ["wen-live-art", "wen-market"],
    descriptions: [
      "Demo plan: see which live performances are scheduled.",
      "Demo plan: allow time to explore the festival stalls.",
    ],
  },
  {
    key: "farmers-market-morning",
    eventKey: "farmers-market",
    ownerKey: "visitor-02",
    activityKeys: ["farmers-produce-market", "farmers-local-products"],
    descriptions: [
      "Demo plan: visit on a Saturday and check the latest opening hours.",
      "Demo plan: compare seasonal produce from different vendors.",
    ],
  },
  {
    key: "farmers-family",
    eventKey: "farmers-market",
    ownerKey: "visitor-03",
    activityKeys: ["farmers-family-day", "farmers-produce-market"],
    descriptions: [
      "Demo plan: check whether family entertainment is scheduled for your visit.",
      "Demo plan: browse the local farmers' stalls.",
    ],
  },
  {
    key: "winter-food",
    eventKey: "winter-village",
    ownerKey: "visitor-04",
    activityKeys: ["winter-food-kiosks", "winter-weekend-entertainment"],
    descriptions: [
      "Demo plan: check the current opening hours and food vendor details.",
      "Demo plan: visit on a weekend to look for live entertainment.",
    ],
  },
  {
    key: "winter-games",
    eventKey: "winter-village",
    ownerKey: "visitor-05",
    activityKeys: ["winter-carnival", "winter-food-kiosks"],
    descriptions: [
      "Demo plan: check game availability and prices at the venue.",
      "Demo plan: explore the food and beverage kiosks.",
    ],
  },
];

const sampleFeedback = [
  "Demo feedback (sample only): I would check the event schedule before planning my visit.",
  "Demo feedback (sample only): The venue and activity details are useful to have together.",
  "Demo feedback (sample only): This looks like a good option for a weekend outing.",
];

function makeDocument(kind, key, fields) {
  return { _id: id(kind, key), ...fields };
}

function makeSeedDocuments(passwordHashes) {
  const users = userDefinitions.map((user) =>
    makeDocument("user", user.key, {
      username: user.username,
      hashedPassword: passwordHashes[user.key],
      role: "user",
    }),
  );
  const locations = locationDefinitions.map(({ key, ...location }) =>
    makeDocument("location", key, location),
  );
  const items = itemDefinitions.map(({ key, ...item }) =>
    makeDocument("item", key, { ...item, isPopular: false }),
  );
  const activities = activityDefinitions.map((activity) =>
    makeDocument("activity", activity.key, {
      name: activity.name,
      startTime: activity.startTime,
      endTime: activity.endTime,
      startDate: date(activity.startDate),
      endDate: date(activity.endDate),
      location: activity.locationKey,
      menu: activity.itemKeys.map((key) => id("item", key)),
      photo: [],
      category: activity.category,
    }),
  );
  const events = eventDefinitions.map((event) =>
    makeDocument("event", event.key, {
      title: event.title,
      description: event.description,
      locations: event.locationKeys.map((key) => id("location", key)),
      startDate: date(event.startDate),
      endDate: date(event.endDate),
      startTime: event.startTime,
      endTime: event.endTime,
      price: event.price,
      priceLabel: event.priceLabel,
      activities: event.activityKeys.map((key) => id("activity", key)),
      accommodations: event.accommodations,
      photo: [],
    }),
  );
  const plans = planDefinitions.map((plan) =>
    makeDocument("plan", plan.key, {
      oneEvent: id("event", plan.eventKey),
      activities: plan.activityKeys.map((key) => id("activity", key)),
      descriptions: plan.descriptions,
      owner: id("user", plan.ownerKey),
    }),
  );
  const comments = activityDefinitions.map((activity, index) =>
    makeDocument("comment", `comment-${activity.key}`, {
      description: sampleFeedback[index % sampleFeedback.length],
      stars: 3 + (index % 3),
      owner: id("user", userDefinitions[index % userDefinitions.length].key),
      activity: id("activity", activity.key),
    }),
  );

  const eventSaves = eventDefinitions.map((event, index) =>
    makeDocument("event-save", event.key, {
      event: id("event", event.key),
      owner: id("user", userDefinitions[index % userDefinitions.length].key),
    }),
  );
  const eventStars = eventDefinitions.flatMap((event, eventIndex) =>
    [0, 1].map((offset) => {
      const ownerIndex = (eventIndex + offset + 1) % userDefinitions.length;
      return makeDocument("event-stars", `${event.key}-${ownerIndex}`, {
        event: id("event", event.key),
        owner: id("user", userDefinitions[ownerIndex].key),
        stars: 4 + ((eventIndex + offset) % 2),
      });
    }),
  );
  const planSaves = planDefinitions.map((plan, index) =>
    makeDocument("plan-save", plan.key, {
      plan: id("plan", plan.key),
      owner: id(
        "user",
        userDefinitions[(index + 2) % userDefinitions.length].key,
      ),
    }),
  );
  const planStars = planDefinitions.map((plan, index) =>
    makeDocument("plan-stars", plan.key, {
      plan: id("plan", plan.key),
      owner: id(
        "user",
        userDefinitions[(index + 3) % userDefinitions.length].key,
      ),
      stars: 4 + (index % 2),
    }),
  );

  return {
    users,
    locations,
    items,
    activities,
    events,
    plans,
    comments,
    eventSaves,
    eventStars,
    planSaves,
    planStars,
  };
}

const modelSets = [
  ["users", User],
  ["locations", Location],
  ["items", Item],
  ["activities", Activity],
  ["events", Event],
  ["plans", Plan],
  ["comments", Comment],
  ["eventSaves", EventSave],
  ["eventStars", EventStars],
  ["planSaves", PlanSave],
  ["planStars", PlanStars],
];

function assertReferences(records, key, referencedIds, label) {
  const existing = new Set(referencedIds.map((value) => value.toString()));
  for (const record of records) {
    const values = Array.isArray(record[key]) ? record[key] : [record[key]];
    for (const value of values) {
      if (!existing.has(value.toString())) {
        throw new Error(`${label} contains an unresolved ${key} reference.`);
      }
    }
  }
}

async function validateSeed(seed) {
  for (const [collection, Model] of modelSets) {
    for (const document of seed[collection]) {
      await new Model(document).validate();
    }
  }

  assertReferences(
    seed.activities,
    "menu",
    seed.items.map((item) => item._id),
    "Activities",
  );
  assertReferences(
    seed.events,
    "locations",
    seed.locations.map((location) => location._id),
    "Events",
  );
  assertReferences(
    seed.events,
    "activities",
    seed.activities.map((activity) => activity._id),
    "Events",
  );
  assertReferences(
    seed.plans,
    "oneEvent",
    seed.events.map((event) => event._id),
    "Plans",
  );
  assertReferences(
    seed.plans,
    "activities",
    seed.activities.map((activity) => activity._id),
    "Plans",
  );
  assertReferences(
    seed.plans,
    "owner",
    seed.users.map((user) => user._id),
    "Plans",
  );
  assertReferences(
    seed.comments,
    "activity",
    seed.activities.map((activity) => activity._id),
    "Comments",
  );
  assertReferences(
    seed.comments,
    "owner",
    seed.users.map((user) => user._id),
    "Comments",
  );
  assertReferences(
    seed.eventSaves.concat(seed.eventStars),
    "event",
    seed.events.map((event) => event._id),
    "Event engagement",
  );
  assertReferences(
    seed.planSaves.concat(seed.planStars),
    "plan",
    seed.plans.map((plan) => plan._id),
    "Plan engagement",
  );
}

function isLocalMongoUri(uri) {
  const hostname = new URL(uri).hostname.toLowerCase();
  return ["localhost", "127.0.0.1", "::1"].includes(hostname);
}

async function upsertDocuments(Model, documents) {
  if (!documents.length) {
    return;
  }
  await Model.bulkWrite(
    documents.map(({ _id, ...fields }) => ({
        updateOne: {
          filter: { _id },
          update: { $set: fields },
          upsert: true,
        },
      })),
    { ordered: true },
  );
}

async function upsertUsers(users) {
  await User.bulkWrite(
    users.map((user) => {
      const { hashedPassword, ...profile } = user;
      const update = {
        $set: profile,
        $setOnInsert: { hashedPassword },
      };
      if (seedPassword) {
        update.$set.hashedPassword = hashedPassword;
      }
      return {
        updateOne: {
          filter: { _id: user._id },
          update,
          upsert: true,
        },
      };
    }),
    { ordered: true },
  );
}

function printCounts(seed) {
  for (const [collection] of modelSets) {
    console.log(`${collection}: ${seed[collection].length}`);
  }
}

function assertPopulated(records, fields, label) {
  for (const record of records) {
    for (const field of fields) {
      const values = Array.isArray(record[field])
        ? record[field]
        : [record[field]];
      if (values.some((value) => !value)) {
        throw new Error(`${label} has an unresolved ${field} reference.`);
      }
    }
  }
}

async function main() {
  if (applyChanges && verifyOnly) {
    throw new Error("Choose either --apply or --verify, not both.");
  }
  if (seedPassword && seedPassword.length < 6) {
    throw new Error("SEED_DEMO_PASSWORD must contain at least 6 characters.");
  }

  const passwordHashes = {};
  for (const user of userDefinitions) {
    const password =
      seedPassword || crypto.randomBytes(32).toString("base64url");
    passwordHashes[user.key] = await bcrypt.hash(password, 12);
  }

  const seed = makeSeedDocuments(passwordHashes);
  await validateSeed(seed);
  printCounts(seed);

  if (!applyChanges && !verifyOnly) {
    console.log("Dry run complete. No database was changed.");
    console.log("Apply with: npm run seed:bahrain -- --apply");
    return;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }
  if (!isLocalMongoUri(uri) && !allowRemote) {
    const operation = verifyOnly ? "verify records" : "apply the seed";
    throw new Error(
      `The configured MongoDB target is not local. Confirm it is a development database, then add --allow-remote to ${operation}.`,
    );
  }

  await mongoose.connect(uri);
  try {
    if (verifyOnly) {
      for (const [collection, Model] of modelSets) {
        const expected = seed[collection].length;
        const found = await Model.countDocuments({
          _id: { $in: seed[collection].map((document) => document._id) },
        });
        console.log(`${collection}: ${found}/${expected} verified`);
        if (found !== expected) {
          throw new Error(`Not all seeded ${collection} records were found.`);
        }
      }
      const [activities, events, plans, comments, eventSaves, eventStars, planSaves, planStars] =
        await Promise.all([
          Activity.find({ _id: { $in: seed.activities.map((item) => item._id) } }).populate("menu"),
          Event.find({ _id: { $in: seed.events.map((item) => item._id) } })
            .populate("locations")
            .populate("activities"),
          Plan.find({ _id: { $in: seed.plans.map((item) => item._id) } })
            .populate("oneEvent")
            .populate("activities")
            .populate("owner"),
          Comment.find({ _id: { $in: seed.comments.map((item) => item._id) } })
            .populate("activity")
            .populate("owner"),
          EventSave.find({ _id: { $in: seed.eventSaves.map((item) => item._id) } })
            .populate("event")
            .populate("owner"),
          EventStars.find({ _id: { $in: seed.eventStars.map((item) => item._id) } })
            .populate("event")
            .populate("owner"),
          PlanSave.find({ _id: { $in: seed.planSaves.map((item) => item._id) } })
            .populate("plan")
            .populate("owner"),
          PlanStars.find({ _id: { $in: seed.planStars.map((item) => item._id) } })
            .populate("plan")
            .populate("owner"),
        ]);
      assertPopulated(activities, ["menu"], "Activities");
      assertPopulated(events, ["locations", "activities"], "Events");
      assertPopulated(plans, ["oneEvent", "activities", "owner"], "Plans");
      assertPopulated(comments, ["activity", "owner"], "Comments");
      assertPopulated(eventSaves, ["event", "owner"], "Event saves");
      assertPopulated(eventStars, ["event", "owner"], "Event ratings");
      assertPopulated(planSaves, ["plan", "owner"], "Plan saves");
      assertPopulated(planStars, ["plan", "owner"], "Plan ratings");
      console.log("Seeded records are present in MongoDB.");
      return;
    }

    await upsertUsers(seed.users);
    await upsertDocuments(Location, seed.locations);
    await upsertDocuments(Item, seed.items);
    await upsertDocuments(Activity, seed.activities);
    await upsertDocuments(Event, seed.events);
    await upsertDocuments(Plan, seed.plans);
    await upsertDocuments(Comment, seed.comments);
    await upsertDocuments(EventSave, seed.eventSaves);
    await upsertDocuments(EventStars, seed.eventStars);
    await upsertDocuments(PlanSave, seed.planSaves);
    await upsertDocuments(PlanStars, seed.planStars);
    console.log("Bahrain event sample data was upserted successfully.");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error("Bahrain event seed failed:", error.message);
  process.exitCode = 1;
});
