/**
 * Felt Sense: "Your Stories" Google Form builder.
 *
 * How to use (about 2 minutes):
 * 1. Open https://script.google.com and click "New project".
 * 2. Delete the sample code, paste this whole file, click Save.
 * 3. Pick createYourStoriesForm in the function menu at the top and click Run.
 * 4. Allow the permissions it asks for (it only creates a form and a sheet in your own Drive).
 * 5. Open "Execution log": it prints the share link (for Instagram) and the edit link.
 * Responses land in a Google Sheet called "Felt Sense: Your Stories (responses)".
 */
function createYourStoriesForm() {
  var form = FormApp.create('Felt Sense: Your Stories');
  form.setDescription(
    'Thank you for being part of Felt Sense. 🤍\n\n' +
    'Tell us what you have been through and what helps you cope. With your permission, we may turn it into a ' +
    'reel so someone who feels exactly like you knows they are not alone.\n\n' +
    'Your story stays anonymous unless you choose otherwise. It takes about 5 minutes.'
  );
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setProgressBar(false);
  form.setConfirmationMessage(
    'Thank you for trusting us with your story. 🤍 Whatever you are carrying, you are not too much, and you are not alone.\n\n' +
    'If you are struggling right now, please reach out to someone you trust or a local helpline.'
  );

  form.addSectionHeaderItem()
    .setTitle('Before you start')
    .setHelpText('We are not therapists, and this form is not monitored in real time. If you are in crisis or thinking about hurting yourself, please contact a local helpline or emergency services right now.');

  form.addParagraphTextItem()
    .setTitle('What would you like to share?')
    .setHelpText('Your story in your own words. A moment, a feeling, something you have never told anyone. Short or long, both are welcome.')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('What helps you cope, even a little?')
    .setHelpText('A habit, a person, a thought, a song. Your answer might help someone else.')
    .setRequired(true);

  form.addCheckboxItem()
    .setTitle('Which of these feel like you? (optional)')
    .setChoiceValues(['Empath', 'Highly sensitive person', 'People-pleaser', 'Overthinker', 'Hyper-independent', 'Introvert', 'Not sure yet'])
    .showOtherOption(true);

  form.addMultipleChoiceItem()
    .setTitle('Can we turn your story into a reel?')
    .setChoiceValues([
      'Yes, keep me anonymous',
      'Yes, you can use my first name',
      'Yes, you can tag my Instagram handle',
      'No, I just wanted to share it'
    ])
    .setRequired(true);

  form.addTextItem()
    .setTitle('First name or Instagram handle (optional)')
    .setHelpText('Only if you chose a first name or a tag above, or if you are happy for us to message you.');

  form.addMultipleChoiceItem()
    .setTitle('Your age range')
    .setHelpText('Stories from under-18s are read with care but are not turned into reels.')
    .setChoiceValues(['Under 18', '18-24', '25-34', '35-44', '45+'])
    .setRequired(true);

  form.addTextItem()
    .setTitle('Country (optional)');

  form.addCheckboxItem()
    .setTitle('Consent')
    .setChoiceValues(['I agree that Felt Sense may adapt my story into a reel in the way I chose above. Details may be changed to protect my privacy, and I can ask for it to be removed at any time by DM.'])
    .setRequired(true);

  var sheet = SpreadsheetApp.create('Felt Sense: Your Stories (responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('SHARE LINK (put this on Instagram): ' + form.getPublishedUrl());
  Logger.log('EDIT LINK (only for you): ' + form.getEditUrl());
  Logger.log('RESPONSES SHEET: ' + sheet.getUrl());
}
