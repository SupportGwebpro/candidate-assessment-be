const cron = require('node-cron');
const env = require('../config/env');
const candidateService = require('../services/candidate.service');

let running = false;

/// Schedule the automatic reminder mails. Does nothing unless
/// REMINDER_CRON_ENABLED=true (enable on a single instance only).
function startReminderJob() {
  if (!env.reminder.enabled) return null;
  if (!cron.validate(env.reminder.cron)) {
    console.error('[reminder job] invalid REMINDER_CRON expression, job not started:', env.reminder.cron);
    return null;
  }

  const task = cron.schedule(
    env.reminder.cron,
    async () => {
      // Skip if the previous run is still going (slow SMTP, many candidates).
      if (running) return;
      running = true;
      try {
        const result = await candidateService.sendDueReminders();
        if (result.due) console.info('[reminder job]', result);
      } catch (error) {
        console.error('[reminder job failed]', error.name);
      } finally {
        running = false;
      }
    },
    { timezone: env.reminder.timezone }
  );
  console.log(`Reminder job scheduled (${env.reminder.cron}, ${env.reminder.timezone})`);
  return task;
}

module.exports = { startReminderJob };
