export const ROLES = {
  DONOR: 'donor',
  RECIPIENT: 'recipient',
  VOLUNTEER: 'volunteer',
  ADMIN: 'admin',
};

export const ROLE_OPTIONS = [
  {
    value: ROLES.DONOR,
    label: 'Food Donor',
    description: 'Share surplus home-cooked meals, restaurant trays, or groceries',
  },
  {
    value: ROLES.RECIPIENT,
    label: 'Community Member',
    description: 'Discover and claim free surplus food nearby with dignity',
  },
  {
    value: ROLES.VOLUNTEER,
    label: 'Pickup Volunteer',
    description: 'Help transport surplus food from donors to neighbors and shelters',
  },
];

export function getRoleLabel(role) {
  const match = ROLE_OPTIONS.find((item) => item.value === role);
  if (match) return match.label;
  if (role === ROLES.ADMIN) return 'Platform Admin';
  return 'Community Member';
}
