import { Activity, Team, User, Workout } from '../models/index.js';
import type { Types } from 'mongoose';

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
}

function isObjectIdArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isObjectId);
}

function focusFromActivityType(type: string) {
  const normalizedType = type.trim().toLowerCase();
  if (['run', 'running', 'cycle', 'cycling', 'walk', 'walking'].includes(normalizedType)) {
    return 'endurance';
  }
  return normalizedType;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as Record<string, unknown>;
  if (
    !isObjectId(userId) ||
    !isObjectId(teamId) ||
    typeof type !== 'string' ||
    type.trim().length === 0 ||
    typeof minutes !== 'number' ||
    !Number.isFinite(minutes) ||
    minutes <= 0
  ) {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('Activity user or team was not found'), { status: 404 });
  }

  const activity = await Activity.create({
    user: userId,
    team: teamId,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  const teams = await Team.find().lean();
  const members = await User.find({ _id: { $in: teams.flatMap((team) => team.members) } })
    .select('name')
    .lean();
  const namesById = new Map(members.map((member) => [member._id.toString(), member.name]));

  return teams.map((team) => ({
    ...team,
    memberNames: team.members.map((id) => namesById.get(id.toString()) ?? id.toString()),
  }));
}

export async function createTeam(input: unknown) {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const { name, mascot, members } = input as Record<string, unknown>;
  const memberIds = members === undefined ? [] : members;
  if (
    typeof name !== 'string' ||
    name.trim().length === 0 ||
    typeof mascot !== 'string' ||
    mascot.trim().length === 0 ||
    !isObjectIdArray(memberIds)
  ) {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const uniqueMemberIds = [...new Set(memberIds.map((id) => id.toLowerCase()))];
  const existingMemberCount = await User.countDocuments({ _id: { $in: uniqueMemberIds } });
  if (existingMemberCount !== uniqueMemberIds.length) {
    throw Object.assign(new Error('Team member was not found'), { status: 404 });
  }

  const team = await Team.create({ name, mascot, members: memberIds });
  return team.toObject();
}

export async function getLeaderboard() {
  const [teams, totals] = await Promise.all([
    Team.find().select('name').lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map<string, number>();
  for (const { _id, totalPoints } of totals) {
    totalsByTeam.set(_id.toString(), totalPoints);
  }

  return teams
    .map(({ _id, name }) => ({
      teamName: name,
      totalPoints: totalsByTeam.get(_id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const [recentActivity, workouts] = await Promise.all([
    Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).select('type').lean(),
    Workout.find().lean(),
  ]);
  const goal = user.fitnessGoal.trim().toLowerCase();
  const recentFocus = recentActivity ? focusFromActivityType(recentActivity.type) : undefined;

  return workouts
    .map((workout) => {
      const matchesGoal = workout.focus.trim().toLowerCase() === goal;
      const matchesActivity = recentFocus !== undefined && workout.focus.trim().toLowerCase() === recentFocus;
      return { workout, matchesGoal, matchesActivity };
    })
    .filter(({ matchesGoal, matchesActivity }) => matchesGoal || matchesActivity)
    .sort((left, right) => Number(right.matchesGoal) - Number(left.matchesGoal))
    .map(({ workout, matchesGoal }) => ({
      ...workout,
      reason: matchesGoal
        ? `Recommended to support your ${user.fitnessGoal} goal.`
        : `Recommended based on your recent ${recentActivity?.type} activity.`,
    }));
}

export { User };
