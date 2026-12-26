import { mutate, readAll } from "../db/jsonStore.js";

const PRIVACY = "privacy";
const BLOCKS = "blocks";

export const DM_MODES = ["everyone", "nobody"];
export const CHALLENGE_MODES = ["everyone", "contacts", "nobody"];
export const SEE_MODES = ["everyone", "friends", "nobody"];
export const COMMUNITY_SEE_MODES = ["everyone", "mutual", "nobody"];
export const DEFAULT_PRIVACY = { dms: "everyone", showStreak: true, streakWho: "everyone", badgesWho: "everyone", communitiesWho: "everyone", mutualFriendsWho: "everyone", readReceipts: true, roomStats: true, challenges: "everyone", leaderboard: true, showOnline: true, showPage: true, joinWho: "friends" };
export const JOIN_MODES = ["friends", "nobody"];

const pick = (value, modes, fallback) => (modes.includes(value) ? value : fallback);

const streakMode = (row) => (SEE_MODES.includes(row?.streakWho) ? row.streakWho : row?.showStreak === false ? "nobody" : "everyone");

const shape = (row) => ({
  dms: DM_MODES.includes(row?.dms) ? row.dms : DEFAULT_PRIVACY.dms,
  showStreak: streakMode(row) !== "nobody",
  streakWho: streakMode(row),
  badgesWho: pick(row?.badgesWho, SEE_MODES, DEFAULT_PRIVACY.badgesWho),
  communitiesWho: pick(row?.communitiesWho, COMMUNITY_SEE_MODES, DEFAULT_PRIVACY.communitiesWho),
  mutualFriendsWho: pick(row?.mutualFriendsWho, SEE_MODES, DEFAULT_PRIVACY.mutualFriendsWho),
  readReceipts: typeof row?.readReceipts === "boolean" ? row.readReceipts : DEFAULT_PRIVACY.readReceipts,
  roomStats: typeof row?.roomStats === "boolean" ? row.roomStats : DEFAULT_PRIVACY.roomStats,
  challenges: CHALLENGE_MODES.includes(row?.challenges) ? row.challenges : DEFAULT_PRIVACY.challenges,
  leaderboard: typeof row?.leaderboard === "boolean" ? row.leaderboard : DEFAULT_PRIVACY.leaderboard,
  showOnline: typeof row?.showOnline === "boolean" ? row.showOnline : DEFAULT_PRIVACY.showOnline,
  showPage: typeof row?.showPage === "boolean" ? row.showPage : DEFAULT_PRIVACY.showPage,
  joinWho: pick(row?.joinWho, JOIN_MODES, DEFAULT_PRIVACY.joinWho),
});

export async function getPrivacy(userId) {
  const rows = await readAll(PRIVACY);
  return shape(rows.find((r) => r.userId === userId));
}

export async function privacyMap(ids) {
  const rows = await readAll(PRIVACY);
  const byId = new Map(rows.map((r) => [r.userId, r]));
  return new Map(ids.map((id) => [id, shape(byId.get(id))]));
}

export function setPrivacy(userId, body = {}) {
  return mutate(PRIVACY, (rows) => {
    const i = rows.findIndex((r) => r.userId === userId);
    const prev = shape(rows[i]);
    const streakWho = SEE_MODES.includes(body.streakWho) ? body.streakWho : typeof body.showStreak === "boolean" ? (body.showStreak ? "everyone" : "nobody") : prev.streakWho;
    const next = {
      dms: DM_MODES.includes(body.dms) ? body.dms : prev.dms,
      showStreak: streakWho !== "nobody",
      streakWho,
      badgesWho: pick(body.badgesWho, SEE_MODES, prev.badgesWho),
      communitiesWho: pick(body.communitiesWho, COMMUNITY_SEE_MODES, prev.communitiesWho),
      mutualFriendsWho: pick(body.mutualFriendsWho, SEE_MODES, prev.mutualFriendsWho),
      readReceipts: typeof body.readReceipts === "boolean" ? body.readReceipts : prev.readReceipts,
      roomStats: typeof body.roomStats === "boolean" ? body.roomStats : prev.roomStats,
      challenges: CHALLENGE_MODES.includes(body.challenges) ? body.challenges : prev.challenges,
      leaderboard: typeof body.leaderboard === "boolean" ? body.leaderboard : prev.leaderboard,
      showOnline: typeof body.showOnline === "boolean" ? body.showOnline : prev.showOnline,
      showPage: typeof body.showPage === "boolean" ? body.showPage : prev.showPage,
      joinWho: pick(body.joinWho, JOIN_MODES, prev.joinWho),
    };
    const row = { userId, ...next, updatedAt: new Date().toISOString() };
    const out = [...rows];
    if (i === -1) out.push(row);
    else out[i] = row;
    return { rows: out, result: next };
  });
}

export async function allBlocks() {
  return readAll(BLOCKS);
}

export async function blockState(a, b) {
  const rows = await readAll(BLOCKS);
  return {
    iBlocked: rows.some((r) => r.userId === a && r.blockedId === b),
    blockedMe: rows.some((r) => r.userId === b && r.blockedId === a),
  };
}

export function setBlock(userId, targetId, on) {
  if (!targetId || targetId === userId) return Promise.resolve({ error: "self", status: 400 });
  return mutate(BLOCKS, (rows) => {
    const has = rows.some((r) => r.userId === userId && r.blockedId === targetId);
    if (on && !has) return { rows: [...rows, { userId, blockedId: targetId, createdAt: new Date().toISOString() }], result: { ok: true, blocked: true } };
    if (!on && has) return { rows: rows.filter((r) => !(r.userId === userId && r.blockedId === targetId)), result: { ok: true, blocked: false } };
    return { rows: null, result: { ok: true, blocked: Boolean(on) } };
  });
}

export async function listBlocked(userId) {
  const [rows, users] = await Promise.all([readAll(BLOCKS), readAll("users")]);
  const byId = new Map(users.map((u) => [u.id, u]));
  return rows
    .filter((r) => r.userId === userId && byId.has(r.blockedId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((r) => ({ id: r.blockedId, createdAt: r.createdAt, user: byId.get(r.blockedId) }));
}

export async function canContact(senderId, targetId) {
  if (senderId === targetId) return { error: "self" };
  const blocks = await blockState(senderId, targetId);
  if (blocks.iBlocked) return { error: "youBlocked" };
  if (blocks.blockedMe) return { error: "blocked" };
  const prefs = await getPrivacy(targetId);
  if (prefs.dms === "nobody") return { error: "privacy" };
  return { ok: true };
}

export async function deletePrivacyData(userId) {
  await mutate(PRIVACY, (rows) => {
    const next = rows.filter((r) => r.userId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
  await mutate(BLOCKS, (rows) => {
    const next = rows.filter((r) => r.userId !== userId && r.blockedId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}

export async function exportPrivacyData(userId) {
  const blocked = await listBlocked(userId);
  return {
    privacy: await getPrivacy(userId),
    blocks: blocked.map((b) => ({ username: b.user.username, createdAt: b.createdAt })),
  };
}
