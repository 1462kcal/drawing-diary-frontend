import { apiFetch } from "../../../api/client";

import type { ProfileUser, Diary } from "../types/profile";

export interface FollowUser {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
}

function normalizeFollowUsers(data: any): FollowUser[] {
  const list = Array.isArray(data)
    ? data
    : (data?.content ?? data?.users ?? data?.members ?? []);

  return list.map((user: any) => ({
    userId: user.userId ?? user.id,
    nickname: user.nickname,
    profileImageUrl: user.profileImageUrl ?? null,
  }));
}

// 내 프로필 조회
export async function getMyProfile(): Promise<ProfileUser> {
  return apiFetch("/api/users/me");
}

// 내 일기 목록
export async function getMyDiaries(): Promise<Diary[]> {
  const data = await apiFetch("/api/diaries/my");

  return data.map((diary: any) => ({
    id: diary.id,
    title: diary.title,
    content: diary.content,
    thumbnailUrl: diary.thumbnailUrl,
    imageUrl: diary.thumbnailUrl,
    createdAt: diary.createdAt,
    categoryId: diary.categoryId ?? undefined,
    categoryName: diary.categoryName ?? undefined,
    visibility: diary.visibility,
  }));
}

// 팔로우
export async function followUser(userId: number): Promise<void> {
  await apiFetch(`/api/users/${userId}/follow`, {
    method: "POST",
  });
}

// 언팔로우
export async function unfollowUser(userId: number): Promise<void> {
  await apiFetch(`/api/users/${userId}/follow`, {
    method: "DELETE",
  });
}

// 팔로워 목록
export async function getFollowers(userId: number): Promise<FollowUser[]> {
  const data = await apiFetch(`/api/users/${userId}/followers`);

  return normalizeFollowUsers(data);
}

// 팔로잉 목록
export async function getFollowings(userId: number): Promise<FollowUser[]> {
  const data = await apiFetch(`/api/users/${userId}/followings`);

  return normalizeFollowUsers(data);
}
