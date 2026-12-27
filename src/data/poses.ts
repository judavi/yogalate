import yogaData from './yogaData.json';
import type { Pose } from '@/types/pose';

export const poses = yogaData as Pose[];

const poseById = new Map(poses.map((pose) => [pose.id, pose]));

export function getPoseById(id: string | undefined | null): Pose | undefined {
  if (!id) return undefined;
  return poseById.get(id);
}

export function getPoseImage(pose: Pose): string {
  return `/posesBasic/${pose.image_name}`;
}

export function getRelatedPoses(pose: Pose): Pose[] {
  return pose.related
    .map((id) => poseById.get(id))
    .filter((related): related is Pose => Boolean(related));
}

export function searchPoses(
  query: string,
  category: string,
  names: Record<string, string>,
): Pose[] {
  const normalized = query.trim().toLowerCase();
  return poses.filter((pose) => {
    if (category !== 'all' && pose.category !== category) return false;
    if (!normalized) return true;
    const englishOrLocalized = (names[pose.id] ?? '').toLowerCase();
    return (
      pose.id.includes(normalized) ||
      pose.sanskrit_name.toLowerCase().includes(normalized) ||
      englishOrLocalized.includes(normalized)
    );
  });
}
