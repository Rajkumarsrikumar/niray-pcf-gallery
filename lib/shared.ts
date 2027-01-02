// Constants and helpers that client components can import without bundling the component catalogue.
export const isAvailable = (c: { availability?: string | null }) => c.availability === "Available";
export const industrySlug = (i: string) => i.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-");
export type Screen = { src: string; w: number; h: number; caption: string; mobile: boolean; v?: string };

export type Theme = { color: string; on: string; soft: string; icon: string; blurb: string };
// Flat colours taken from the four logo tiles (plus one), one per industry.
export const theme: Record<string, Theme> = {
  "Cross-industry": { color: "#007B7F", on: "#FFFFFF", soft: "#E3F2F2", icon: "grid", blurb: "Grids, navigation, scheduling and maps for any business app." },
  "Healthcare & Life Sciences": { color: "#3E9A3B", on: "#FFFFFF", soft: "#E8F5E7", icon: "heart", blurb: "Patient access, clinical documentation and care coordination." },
  "Government & Public Sector": { color: "#003B5C", on: "#FFFFFF", soft: "#E3ECF1", icon: "landmark", blurb: "Citizen portals, permits, grants, benefits and case work." },
  "Financial Services & Insurance": { color: "#5B7B8C", on: "#FFFFFF", soft: "#ECF1F4", icon: "bank", blurb: "Banking, lending, wealth, claims and policy servicing." },
  Education: { color: "#8DC63F", on: "#003B5C", soft: "#F1F8E6", icon: "cap", blurb: "Admissions, student records, fees and timetables." },
  Manufacturing: { color: "#C46A1B", on: "#FFFFFF", soft: "#FBF0E6", icon: "factory", blurb: "OEE, quality, shop-floor execution, traceability and maintenance." },
  "Real Estate & Facilities": { color: "#6B4C9A", on: "#FFFFFF", soft: "#F0EBF6", icon: "box", blurb: "Property leasing, rent rolls, maintenance and facilities operations." },
  "Media & Entertainment": { color: "#B23A48", on: "#FFFFFF", soft: "#F8E8EA", icon: "layers", blurb: "Production scheduling, rights, royalties and content operations." },
  Nonprofit: { color: "#C0577A", on: "#FFFFFF", soft: "#F9EAF0", icon: "heart", blurb: "Donors, grants, volunteers, programmes and impact reporting." },
  "Retail & Hospitality": { color: "#D9822B", on: "#FFFFFF", soft: "#FBF1E6", icon: "cart", blurb: "Store operations, stock, guest service and loyalty." },
  "Logistics & Transport": { color: "#2F6F9F", on: "#FFFFFF", soft: "#E6EFF6", icon: "arrow", blurb: "Dispatch, fleet, yard, warehouse and proof of delivery." },
  "Energy & Utilities": { color: "#E0A100", on: "#003B5C", soft: "#FCF5E0", icon: "bolt", blurb: "Outages, metering, field crews and asset maintenance." },
  "Professional Services": { color: "#4A5A8C", on: "#FFFFFF", soft: "#ECEEF5", icon: "doc", blurb: "Engagements, timesheets, resourcing and client billing." },
  Agriculture: { color: "#5E8C31", on: "#FFFFFF", soft: "#EEF4E6", icon: "grid", blurb: "Crops, livestock, harvest, traceability and farm compliance." },
  Telecommunications: { color: "#0E7C9B", on: "#FFFFFF", soft: "#E3F1F5", icon: "phone", blurb: "Orders, fibre builds, network tickets and subscriber care." },
  "Construction & Engineering": { color: "#B5651D", on: "#FFFFFF", soft: "#F7EDE4", icon: "factory", blurb: "Site diaries, RFIs, variations, safety and project controls." },
  Legal: { color: "#3B3F58", on: "#FFFFFF", soft: "#EBEBEF", icon: "landmark", blurb: "Matters, intake, deadlines, billing and conflict checks." },
  "Mining & Natural Resources": { color: "#8A6D3B", on: "#FFFFFF", soft: "#F3EEE5", icon: "box", blurb: "Shift reporting, haulage, maintenance and site safety." },
  Automotive: { color: "#A23B2A", on: "#FFFFFF", soft: "#F6E9E6", icon: "bolt", blurb: "Dealer sales, service lanes, parts and vehicle stock." },
  "Hospitality & Travel": { color: "#1E8C7E", on: "#FFFFFF", soft: "#E4F3F1", icon: "search", blurb: "Front desk, revenue, tours, airlines and travel desks." },
  Pharmaceuticals: { color: "#5A6FB5", on: "#FFFFFF", soft: "#ECEFF8", icon: "shield", blurb: "GMP quality, clinical trials, regulatory and medical affairs." },
  "Sports & Fitness": { color: "#2E9E5B", on: "#FFFFFF", soft: "#E5F4EB", icon: "check", blurb: "Clubs, squads, athletes, gyms and match-day operations." },
  "Oil & Gas": { color: "#40464F", on: "#FFFFFF", soft: "#ECEDEE", icon: "layers", blurb: "Wells, drilling, production, pipelines and process safety." },
  "Construction Equipment Rental": { color: "#9C5A12", on: "#FFFFFF", soft: "#F6ECE2", icon: "box", blurb: "Rental fleet, quotes, deliveries, off-hire and billing." },
  "Pension & Retirement Administration": { color: "#2C5F7C", on: "#FFFFFF", soft: "#E5EEF3", icon: "bank", blurb: "Member records, retirements, transfers, payroll and pension casework." },
  "Funeral Services": { color: "#5C5470", on: "#FFFFFF", soft: "#EEEDF2", icon: "heart", blurb: "Arrangements, care of the deceased, cemeteries, preneed and aftercare." },
  "Higher Education Research": { color: "#2B7A4B", on: "#FFFFFF", soft: "#E4F1E9", icon: "cap", blurb: "Grants, protocols, compliance, labs and research administration." },
  "Public Safety & Emergency Services": { color: "#B8322A", on: "#FFFFFF", soft: "#F7E7E6", icon: "shield", blurb: "Incidents, crews, inspections, evidence and community safety." },
  "Aerospace & Defence": { color: "#34495E", on: "#FFFFFF", soft: "#E8ECF0", icon: "layers", blurb: "Airworthiness, MRO, programme controls and export compliance." },
  "Insurance Claims": { color: "#7A4E8C", on: "#FFFFFF", soft: "#F1EBF4", icon: "doc", blurb: "First notice of loss, adjusting, reserves, recoveries and fraud review." },
  "Marine & Ports": { color: "#1F5F8B", on: "#FFFFFF", soft: "#E4EDF4", icon: "arrow", blurb: "Berths, vessel calls, terminals, port safety and marine services." },
  "Food & Beverage": { color: "#C2571A", on: "#FFFFFF", soft: "#F9EDE5", icon: "cart", blurb: "Food safety, HACCP, allergens, batches and plant hygiene." },
  "Defence Logistics": { color: "#4B5D3A", on: "#FFFFFF", soft: "#EDF0E9", icon: "box", blurb: "Supply, equipment accountability, maintenance and readiness." },
  "Insurance Brokerage": { color: "#3D6B8E", on: "#FFFFFF", soft: "#E7EEF4", icon: "search", blurb: "Placements, renewals, client servicing and broker compliance." },
  "Waste & Recycling": { color: "#4E8A3E", on: "#FFFFFF", soft: "#EAF3E8", icon: "check", blurb: "Collections, dispatch, recycling, compliance and customer service." },
  "Veterinary Practices": { color: "#2A8C8C", on: "#FFFFFF", soft: "#E3F3F3", icon: "heart", blurb: "Patients, appointments, treatments, client care and practice compliance." },
  "Dental Practices": { color: "#4A7FB5", on: "#FFFFFF", soft: "#E8F0F7", icon: "check", blurb: "Treatment plans, recalls, insurance, sterilisation and practice operations." },
  "Chemicals": { color: "#7D6B1E", on: "#FFFFFF", soft: "#F3F0E3", icon: "shield", blurb: "Process safety, hazardous materials, quality and regulatory compliance." },
  "Water & Wastewater": { color: "#1B7FA6", on: "#FFFFFF", soft: "#E3F1F6", icon: "bolt", blurb: "Treatment, networks, sampling, permits and field operations." },
  "Vehicle Leasing & Fleet Management": { color: "#5D6D7E", on: "#FFFFFF", soft: "#EDEFF1", icon: "arrow", blurb: "Lease quotes, fleet operations, maintenance and end-of-contract." },
  "Recruitment & Staffing": { color: "#8E4585", on: "#FFFFFF", soft: "#F4E9F1", icon: "search", blurb: "Job orders, candidates, interviews, timesheets and placements." },
  "Childcare & Early Learning": { color: "#E86A92", on: "#FFFFFF", soft: "#FDEDF2", icon: "heart", blurb: "Enrolments, waitlists, sign-in and sign-out, ratios and parent updates." },
  "Beauty & Wellness Salons": { color: "#B0705A", on: "#FFFFFF", soft: "#F6ECE8", icon: "heart", blurb: "Appointments, stylists, treatments, client records and salon operations." },
  "Optometry & Eye Care": { color: "#2A7F9E", on: "#FFFFFF", soft: "#E8F3F7", icon: "search", blurb: "Eye exams, recalls, spectacle and contact lens orders, and optical store operations." },
  "Driving Schools": { color: "#C46A1E", on: "#FFFFFF", soft: "#FAEEE3", icon: "cap", blurb: "Learner bookings, instructor diaries, lesson packages, test readiness and training vehicles." },
  "Pharmacy Retail": { color: "#1F8A70", on: "#FFFFFF", soft: "#E6F4EF", icon: "heart", blurb: "Prescription queues, dispensing safety, controlled medicine registers and pharmacy store operations." },
  "Physiotherapy & Rehab Clinics": { color: "#4F5BB8", on: "#FFFFFF", soft: "#ECEEF8", icon: "check", blurb: "Treatment plans, therapy sessions, exercise programmes, outcome tracking and rehab clinic operations." },
  "Hearing Care & Audiology": { color: "#7A4FA8", on: "#FFFFFF", soft: "#F2ECF8", icon: "phone", blurb: "Hearing tests, audiograms, hearing aid trials, fittings, repairs, warranties and audiology clinic operations." },
  "Home Care Agencies": { color: "#B5476B", on: "#FFFFFF", soft: "#F8EBF0", icon: "shield", blurb: "Client referrals, care plans, caregiver matching, visit verification and home care agency operations." },
  "Cleaning & Janitorial Services": { color: "#2A8C82", on: "#FFFFFF", soft: "#E6F4F2", icon: "check", blurb: "Cleaning contract bids, workforce wage compliance, site rosters, quality audits and janitorial business operations." },
  "Security Guarding Services": { color: "#3A4A6B", on: "#FFFFFF", soft: "#EBEEF4", icon: "shield", blurb: "Guard tour patrols, site post orders, incident reports, officer licensing and security guarding operations." },
};
export const themeFor = (industry: string) => theme[industry] ?? theme["Cross-industry"];

export const HEALTH_NOTICE = "UI/documentation aid – not a medical device; validate clinically before use.";
export const CONTACT = "info@nirayitsolutions.com";

/** Licence prices in US dollars (set by Niray, Dec 2026). */
export const PRICE = { component: 50, pack: 1000 } as const;
export const formatPrice = (usd: number) => `US$${usd.toLocaleString("en-US")}`;
export const priceOf = (kind: "component" | "pack") => (kind === "pack" ? PRICE.pack : PRICE.component);
