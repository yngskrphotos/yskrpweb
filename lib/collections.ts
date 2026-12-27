import type {Photo, Project} from "./content";

export type Collection = {
  key: string;
  title: string;
  cover: string;
  categories: string[];
  photos: Photo[];
  href: string;
};

export const categoryKey = (category: string) => category.trim().toLowerCase();

export function collectionPhotos(photos: Photo[], category: string) {
  return photos.filter(photo => !photo.project && categoryKey(photo.category) === categoryKey(category));
}

// Projects stay in their CMS display order. Independent photographs are
// grouped by category instead of appearing individually on the homepage.
export function getCollections(projects: Project[], photos: Photo[], categories: string[]): Collection[] {
  const projectCollections = projects.flatMap(project => {
    const images = photos.filter(photo => photo.project === project.slug);
    if (images.length === 0) return [];
    return [{
      key: `project:${project.slug}`,
      title: project.title,
      cover: project.cover || images[0].src,
      categories: [...new Set(images.map(photo => photo.category))],
      photos: images,
      href: `/work/?project=${encodeURIComponent(project.slug)}`,
    }];
  });
  const independentCategories = [...new Map(
    [...categories, ...photos.filter(photo => !photo.project).map(photo => photo.category)]
      .map(category => [categoryKey(category), category])
  ).values()];
  const categoryCollections = independentCategories.flatMap(category => {
    const images = collectionPhotos(photos, category);
    if (images.length === 0) return [];
    return [{
      key: `category:${categoryKey(category)}`,
      title: category,
      cover: images[0].src,
      categories: [category],
      photos: images,
      href: `/work/?category=${encodeURIComponent(category)}`,
    }];
  });
  return [...projectCollections, ...categoryCollections];
}
