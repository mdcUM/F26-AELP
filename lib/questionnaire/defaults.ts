import type { Question, Questionnaire } from "@/lib/questionnaire/config";

const INDUSTRIES = [
  "Agriculture and food",
  "Airlines and travel",
  "Banking and finance",
  "Education",
  "Energy and utilities",
  "Entertainment and live events",
  "Groceries and retail",
  "Health care",
  "Housing",
  "Internet, phone, and cable",
  "News and media",
  "Pharmacies and prescription drugs",
  "Restaurants and delivery",
  "Technology and online platforms",
  "Transportation and shipping",
];

const TIMEFRAMES = [
  "It's happening now",
  "Within the last month",
  "Within the last year",
  "1 to 3 years ago",
  "More than 3 years ago",
  "Not sure",
];

const REPORTER_ROLES = [
  "Consumer / customer",
  "Employee or former employee",
  "Gig worker or independent contractor",
  "Small business owner",
  "Supplier or vendor",
  "Farmer or rancher",
  "Renter or homeowner",
  "Patient or caregiver",
  "Researcher or journalist",
  "Community advocate",
];

const STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado",
  "Connecticut", "Delaware", "District of Columbia", "Florida", "Georgia",
  "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
  "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota",
  "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota",
  "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island",
  "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
  "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
  "Nationwide or online",
];

function question(changes: Pick<Question, "id" | "type" | "label"> & Partial<Question>): Question {
  return {
    placeholder: "",
    help: "",
    required: true,
    hidden: false,
    options: [],
    other: false,
    ...changes,
  };
}

/** The form as it is until someone saves changes in Admin > Questionnaire. */
export const DEFAULT_QUESTIONNAIRE: Questionnaire = {
  questions: [
    question({
      id: "company",
      type: "short",
      label: "Company",
      placeholder: "e.g. Invitation Homes",
    }),
    question({
      id: "industry",
      type: "choice",
      label: "Industry",
      placeholder: "Select an industry",
      options: INDUSTRIES,
      other: true,
    }),
    question({
      id: "description",
      type: "long",
      label: "What did you see or experience?",
      placeholder: "Plain language is great. Include dates, places, and names if you know them.",
    }),
    question({
      id: "state",
      type: "choice",
      label: "Where? (state)",
      placeholder: "Select a state",
      options: STATES,
    }),
    question({
      id: "timeframe",
      type: "choice",
      label: "When did this happen?",
      placeholder: "Select",
      options: TIMEFRAMES,
    }),
    question({
      id: "reporterRole",
      type: "choice",
      label: "You are a...",
      placeholder: "Select",
      options: REPORTER_ROLES,
      other: true,
    }),
    question({
      id: "contact",
      type: "contact",
      label: "Email",
      placeholder: "you@example.com",
      required: false,
    }),
  ],
  steps: [
    {
      title: "We read every report.",
      body: "AELP staff review each submission by hand.",
      contactOnly: false,
    },
    {
      title: "We decide where it goes.",
      body: "Each report is set aside for follow-up, marked as reviewed, or filtered out as spam.",
      contactOnly: false,
    },
    {
      title: "We may follow up.",
      body: "Only if you leave your email and opt in.",
      contactOnly: true,
    },
  ],
  text: {
    eyebrow: "Public reporting",
    title: "Seen something? Report it.",
    intro:
      "AELP reviews every submission. Nothing is published without review. You can submit anonymously.",
    consentLabel: "AELP can follow up with me",
    consentNote: "Your email is never published or shared.",
    submitLabel: "Submit report",
    footnote: "Reports are reviewed by AELP staff before any information is used.",
    thanksTitle: "Thank you",
    thanksBody: "AELP staff review every submission.",
    thanksContact: "If you left your email and opted in, we may contact you to learn more.",
  },
};
