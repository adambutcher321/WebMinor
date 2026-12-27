/* Every form promises the same reply time, in the same words. If this changes,
   change it here: the contact page and the terms read it too. */
export const REPLY_TIME = "within one working day";

/** Where every "Design my home page" button lands: the form, not the top of the page. */
export const ENQUIRY_PATH = "/contact#enquiry";

/** The secondary offer: a review of a site the visitor already has. */
export const WEBSITE_REVIEW_OFFER = {
  name: "Free website review",
  cta: "Get my free website review",
  next: `I’ll look over your website and ring or email you ${REPLY_TIME} with what I found and what I’d fix first.`,
};

/** The headline offer everywhere: see your home page before you pay. */
export const HOME_PAGE_OFFER = {
  name: "Home page design",
  cta: "Design my home page",
  next: `I’ll ring or email you ${REPLY_TIME} to ask about your business and what you’d like on the home page. Once I have your words and photos, the home page comes to you as a private link.`,
};
