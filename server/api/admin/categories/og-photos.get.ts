 
import { serverSupabaseServiceRole } from '#supabase/server';
import { assertAdmin } from '~~/server/utils/assertAdmin';
import { pickCategoryOgPhotos, pickOgPhotoUrl } from '~~/app/utils/ogCard';


const PHOTOS_LIMIT = 12;
const PRODUCTS_SCAN_LIMIT = 300;

type ProductRow = {
  primary_category_id: number
  variants: { active: boolean | null; images: { url: string; position: number | null }[] | null }[] | null
};

// Фото-кандидаты для карточки категории: первые фото её товаров и товаров подкатегорий
export default defineEventHandler(async (event) => {
  await assertAdmin(event);

  const client = await serverSupabaseServiceRole(event);
  const categoryId = Number(getQuery(event).id);

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Category ID required' });
  }

  const { data: closure, error: closureError } = await client
    .from('category_closure')
    .select('descendant_id')
    .eq('ancestor_id', categoryId);

  if (closureError) {
    throw createError({ statusCode: 500, statusMessage: closureError.message });
  }

  const categoryIds = [...new Set([categoryId, ...(closure || []).map(row => row.descendant_id)])];

  const { data: products, error: productsError } = await client
    .from('products')
    .select(`
      primary_category_id,
      variants:product_variants (
        active,
        images:product_variant_images!product_variant_images_variant_id_fkey ( url, position )
      )
    `)
    .in('primary_category_id', categoryIds)
    .eq('active', true)
    .order('created_at', { ascending: false })
    .limit(PRODUCTS_SCAN_LIMIT);

  if (productsError) {
    throw createError({ statusCode: 500, statusMessage: productsError.message });
  }

  const candidates = ((products || []) as unknown as ProductRow[])
    .map(product => ({ categoryId: product.primary_category_id, photoUrl: pickOgPhotoUrl(product.variants) }))
    .filter((candidate): candidate is { categoryId: number; photoUrl: string } => Boolean(candidate.photoUrl));

  return { photos: pickCategoryOgPhotos(candidates, categoryId, PHOTOS_LIMIT) };
});
