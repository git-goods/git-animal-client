/** 'DESSERT_FOX_COLLABORATOR' → 'Dessert Fox Collaborator' */
export const formatTypeName = (type: string) =>
  type
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
