/** Everything the phone line says. Written for text-to-speech: digits are spelled out. */

/** Safety message comes FIRST, before any menu option, and doubles as the recording notice
 *  (Maryland requires all parties' consent to record). */
export const greeting = (hasExtensions: boolean) =>
  "Thank you for calling Christ Apostolic Church, Salvation Center. " +
  "This call may be recorded. " +
  "If this is an emergency, hang up and dial nine, one, one. " +
  "For crisis support, call or text nine, eight, eight. " +
  "For urgent pastoral help, press 1. " +
  "For service times and our address, press 2. " +
  "To leave a prayer request, press 3. " +
  (hasExtensions ? "To reach someone by extension, press 5. " : "") +
  "To leave a message, press 4, or stay on the line.";

export const INFO =
  "Sunday school begins at nine twenty five A M, and worship service at ten thirty A M, Eastern time. " +
  "We are at one zero seven one zero Marriottsville Road, Randallstown, Maryland. " +
  "More details are at C A C salvation center dot org. " +
  "To leave a message, stay on the line after the tone.";

export const MESSAGE_PROMPT =
  "Please leave your name, your number, and your message after the tone. Press the pound key when you are finished.";

export const PRAYER_PROMPT =
  "Please say your prayer request after the tone. You may leave your name and number if you would like someone to follow up. Press the pound key when you are finished.";

export const URGENT_HOLD = "Please hold while we try to reach a pastor.";

export const URGENT_UNAVAILABLE =
  "We could not reach anyone right now. Please leave your name, your number, and a short message after the tone, and someone will call you back as soon as possible. If this is an emergency, hang up and dial nine, one, one. For crisis support, call or text nine, eight, eight.";

export const THANKS =
  "Thank you. God bless you. If you or someone else is in danger, hang up and dial nine, one, one, or call or text nine, eight, eight. Goodbye.";

/** Read to the church leader before an urgent call is connected. */
export const SCREEN_PROMPT =
  "Urgent call from the Christ Apostolic Church Salvation Center line. Press 1 to accept.";

/** "101" is read as "one zero one", not "one hundred and one". */
const spell = (code: string) => code.split("").join(" ");

export const directory = (extensions: { code: string; name: string }[], invalid: boolean) =>
  (invalid ? "Sorry, that is not a valid extension. " : "") +
  "Please enter the three digit extension. " +
  extensions.map((e) => `For ${e.name}, ${spell(e.code)}.`).join(" ");

export const extensionHold = (name: string) => `Please hold while we try to reach ${name}.`;

export const extensionUnavailable = (name: string) =>
  `${name} is not available right now. Please leave your name, your number, and your message after the tone. Press the pound key when you are finished.`;

/** Read to a staff member before an extension call is connected. */
export const extensionScreen = (name: string) =>
  `Christ Apostolic Church Salvation Center call for ${name}. Press 1 to accept.`;
