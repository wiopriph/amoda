export type MenuCategory = {
  id: number
  slug: string
  name: string
  image: string | null
  parent_id: number | null
};

export type CategoryMenuNode = MenuCategory & {
  children: CategoryMenuNode[]
};

// Единственный корень ("Moda Feminina") в меню не показываем: первым уровнем идут его разделы
export const buildCategoryMenu = (categories: MenuCategory[]): CategoryMenuNode[] => {
  const knownIds = new Set(categories.map(category => category.id));

  // Раздел, чей родитель выключен, поднимается в корень, а не пропадает из меню
  const parentIdOf = (category: MenuCategory) =>
    (category.parent_id !== null && knownIds.has(category.parent_id) ? category.parent_id : null);

  const buildNodes = (parentId: number | null): CategoryMenuNode[] =>
    categories
      .filter(category => parentIdOf(category) === parentId)
      .map(category => ({ ...category, children: buildNodes(category.id) }));

  const roots = buildNodes(null);
  const [onlyRoot] = roots;

  if (roots.length === 1 && onlyRoot && onlyRoot.children.length > 0) {
    return onlyRoot.children;
  }

  return roots;
};

// Одна строка на подраздел; раздел без подразделов идёт в список сам
export const flattenCategoryMenu = (groups: CategoryMenuNode[]): CategoryMenuNode[] =>
  groups.flatMap(group => (group.children.length ? group.children : [group]));
