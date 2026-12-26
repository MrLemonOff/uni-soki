import { readAll } from "../db/jsonStore.js";
import { getStreak } from "../activity/studyDays.js";
import { cleanLine, personOf, publicAvatar } from "../social/shared.js";
import { isAdmin } from "../admin/admins.js";
import { badgesOf } from "../social/badges.js";
import { getSite } from "../admin/site.js";
import { friendIdsOf, whereabouts } from "../social/friends.js";
import { allBlocks, blockState, canContact, getPrivacy } from "./privacy.js";

const USERNAME = /^[a-z0-9._]{3,30}$/;
const SEARCH_MAX = 20;

const fold = (s) =>
  String(s ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export async function findByUsername(username) {
  const name = String(username ?? "").trim().toLowerCase().replace(/^@/, "");
  if (!USERNAME.test(name)) return null;
  const users = await readAll("users");
  return users.find((u) => u.username === name) ?? null;
}

export async function searchPeople(me, query) {
  const q = fold(cleanLine(query)).replace(/^@/, "");
  if (q.length < 2) return [];
  const [users, blocks] = await Promise.all([readAll("users"), allBlocks()]);
  const blockedMe = new Set(blocks.filter((b) => b.blockedId === me.id).map((b) => b.userId));
  const scored = [];
  for (const u of users) {
    if (u.id === me.id || blockedMe.has(u.id)) continue;
    const name = fold(u.displayName);
    let score = -1;
    if (u.username === q) score = 0;
    else if (u.username.startsWith(q)) score = 1;
    else if (name.startsWith(q)) score = 2;
    else if (name.split(/\s+/).some((w) => w.startsWith(q))) score = 3;
    else if (name.includes(q)) score = 4;
    if (score >= 0) scored.push({ u, score });
  }
  scored.sort((a, b) => a.score - b.score || a.u.username.localeCompare(b.u.username));
  return scored.slice(0, SEARCH_MAX).map(({ u }) => personOf(u));
}

export async function getPublicProfile(me, username) {
  const target = await findByUsername(username);
  if (!target) return null;
  const self = target.id === me.id;
  const blocks = self ? { iBlocked: false, blockedMe: false } : await blockState(me.id, target.id);
  if (blocks.blockedMe) return null;
  const [privacy, users] = await Promise.all([getPrivacy(target.id), readAll("users")]);
  const needFriends = !self && (privacy.mutualFriendsWho !== "nobody" || [privacy.streakWho, privacy.badgesWho].includes("friends"));
  const [targetFriends, myFriends] = needFriends ? await Promise.all([friendIdsOf(target.id), friendIdsOf(me.id)]) : [new Set(), new Set()];
  const isFriend = targetFriends.has(me.id);
  const allowed = (mode) => self || mode === "everyone" || (mode === "friends" && isFriend);
  const showStreak = allowed(privacy.streakWho);
  const streak = showStreak ? await getStreak(target.id) : null;
  const showBadges = allowed(privacy.badgesWho) && (await getSite()).features.badges !== false;
  const hide = [];
  if (!showStreak) hide.push("streak");
  const badges = showBadges ? await badgesOf(target, { includeLocked: self, hide }) : null;
  const showMutualFriends = !self && allowed(privacy.mutualFriendsWho);
  let mutualFriends = null;
  if (showMutualFriends) {
    const blocks = await allBlocks();
    const barred = new Set(blocks.filter((b) => b.userId === me.id || b.blockedId === me.id).map((b) => (b.userId === me.id ? b.blockedId : b.userId)));
    const people = users.filter((u) => myFriends.has(u.id) && targetFriends.has(u.id) && u.id !== me.id && u.id !== target.id && !u.blocked && !barred.has(u.id));
    mutualFriends = { count: people.length, people: people.slice(0, 8).map(personOf) };
  }
  const contact = self ? { ok: false } : await canContact(me.id, target.id);
  const friendly = !self && (await friendIdsOf(me.id)).has(target.id);
  const status = self ? null : isAdmin(me) ? whereabouts(target.id, { showOnline: true, showPage: true }) : friendly ? whereabouts(target.id, privacy) : null;
  return {
    profile: {
      username: target.username,
      displayName: target.displayName,
      avatar: publicAvatar(target.avatar),
      admin: isAdmin(target),
      bio: target.bio ?? "",
      bacYear: target.bacYear,
      stream: target.stream,
      free: target.free === true,
      other: target.other === true,
      filiere: target.filiere ?? null,
      joinedAt: target.createdAt,
      streak: streak ? { current: streak.current, best: streak.best, today: streak.today } : null,
      streakHidden: !showStreak,
      badges,
      badgesHidden: !showBadges,
      communities: null,
      mutualCommunities: [],
      mutualFriends,
      mutualFriendsHidden: !self && !showMutualFriends,
      isFriend,
      status,
      sees: self ? { streak: privacy.streakWho, badges: privacy.badgesWho, communities: privacy.communitiesWho, mutualFriends: privacy.mutualFriendsWho } : null,
    },
    relation: { self, iBlocked: blocks.iBlocked, canMessage: Boolean(contact.ok) && friendly, reason: !contact.ok ? contact.error ?? null : friendly ? null : "notFriends" },
    targetId: target.id,
  };
}

