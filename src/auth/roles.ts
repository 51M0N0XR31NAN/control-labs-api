export const USER_ROLES = ['ADMIN', 'GUARDA', 'INSTRUCTOR'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type UserRoleTuple = readonly [UserRole, ...UserRole[]];

