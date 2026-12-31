export default {
  // THE LAUNCH SWITCH.
  // false: coming soon section on top, every button is "Register your interest", no questionnaire link.
  // true:  coming soon section gone, buttons are "Get started" and lead to the questionnaire.
  launched: false,

  // Only written into the page once launched is true.
  questionnaireUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSckb-5bm2aP2OeLoKrFuSeVIdXXSlsOHSM0Djz83kIZGLYedg/viewform',

  // The two numbers in the MailerLite embedded form code:
  // https://assets.mailerlite.com/jsonp/<accountId>/forms/<formId>/subscribe
  // While either is blank, "Register your interest" opens an email to the clinic instead of the email box.
  mailerlite: { accountId: '', formId: '' },

  // Set to true once a fluent speaker has approved the te reo Māori text. It never shows before launch.
  maoriApproved: false,
};
