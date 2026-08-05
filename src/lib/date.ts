// Post dates are date-only strings; format in UTC so no timezone can
// shift the day. Two shapes: "Dec 3, 2025" on cards, "December 3, 2025"
// on the detail meta row and the OG card.
export const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

export const longDate = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})
