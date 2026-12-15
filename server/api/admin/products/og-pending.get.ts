 
import { serverSupabaseServiceRole } from '#supabase/server';
import { assertAdmin } from '~~/server/utils/assertAdmin';
import { pickOgPhotoUrl } from '~~/app/utils/ogCard';


type PendingRow = {
  id: number
  title: string
  category: { name: string } | null
  variants: { active: boolean | null; images: { url: string; position: number | null }[] | null }[] | null
};

// Товары с фото, у которых ещё нет карточки для шаринга
export default defineEventHandler(async (event) => {
  await assertAdmin(event);

  const client = await serverSupabaseServiceRole(event);

  const { data, error } = await client
    .from('products')
    .select(`
      id, title,
      category:categories!products_primary_category_id_fkey ( name ),
      variants:product_variants (
        active,
        images:product_variant_images!product_variant_images_variant_id_fkey ( url, position )
      )
    `)
    .is('og_image', null)
    .order('id');

  if (error) {
    throw createError({ statusCode: 500, statusMessage: error.message });
  }

  return ((data || []) as unknown as PendingRow[])
    .map(row => ({
      id: row.id,
      title: row.title,
      categoryName: row.category?.name ?? null,
      photoUrl: pickOgPhotoUrl(row.variants),
    }))
    .filter((item): item is typeof item & { photoUrl: string } => Boolean(item.photoUrl));
});
