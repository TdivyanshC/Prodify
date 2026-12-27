import { logger } from '../lib/logger';
import { col, getDb } from './mongo';

// One-time data changes, run at boot. Each step is idempotent and recorded only
// once it finishes, so a restart midway simply runs it again.
const steps: Record<string, () => Promise<void>> = {
  // Friend alerts used to start off, so nobody heard about friends' spaces.
  // Turns them on for friendships made before that became the default.
  friend_alerts_default_on: async () => {
    for await (const f of col('friendships').find({ status: 'accepted' })) {
      await col('users').updateOne({ _id: f.userIdA }, { $addToSet: { 'notificationPrefs.friendAlertIds': f.userIdB } });
      await col('users').updateOne({ _id: f.userIdB }, { $addToSet: { 'notificationPrefs.friendAlertIds': f.userIdA } });
    }
  },
};

export async function runMigrations() {
  const done = getDb().collection<{ _id: string; at: Date }>('migrations');
  for (const [id, run] of Object.entries(steps)) {
    if (await done.findOne({ _id: id })) continue;
    await run();
    await done.updateOne({ _id: id }, { $set: { at: new Date() } }, { upsert: true });
    logger.info({ id }, 'migration applied');
  }
}
