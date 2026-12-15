/* eslint-disable camelcase */
import { randomUUID } from 'node:crypto';
import { serverSupabaseServiceRole } from '#supabase/server';
import { assertAdmin } from '~~/server/utils/assertAdmin';
import { assertUploadedJpeg } from '~~/server/utils/uploads';
import { getProductStoragePath } from '~~/server/utils/productOgImage';


export default defineEventHandler(async (event) => {
  await assertAdmin(event);

  const client = await serverSupabaseServiceRole(event);
  const form = await readMultipartFormData(event);
  const productId = Number(form?.find(part => part.name === 'product_id')?.data?.toString());
  const file = form?.find(part => part.name === 'file' && part.filename);

  if (!Number.isInteger(productId) || productId <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Product ID required' });
  }

  assertUploadedJpeg(file, 600 * 1024);

  const { data: product, error: productError } = await client
    .from('products')
    .select('og_image')
    .eq('id', productId)
    .maybeSingle();

  if (productError) {
    throw createError({ statusCode: 500, statusMessage: productError.message });
  }

  if (!product) {
    throw createError({ statusCode: 404, statusMessage: 'Product not found' });
  }

  // Новое имя на каждую версию: мессенджеры кэшируют превью по адресу
  const storagePath = `products/og/${productId}-${randomUUID()}.jpg`;

  const { error: uploadError } = await client
    .storage.from('products')
    .upload(storagePath, file!.data, {
      contentType: 'image/jpeg',
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw createError({ statusCode: 500, statusMessage: uploadError.message });
  }

  const { data: publicData } = client.storage.from('products').getPublicUrl(storagePath);

  const { error: updateError } = await client
    .from('products')
    .update({ og_image: publicData.publicUrl })
    .eq('id', productId);

  if (updateError) {
    await client.storage.from('products').remove([storagePath]);

    throw createError({ statusCode: 500, statusMessage: updateError.message });
  }

  const previousPath = getProductStoragePath(product.og_image);

  if (previousPath) {
    await client.storage.from('products').remove([previousPath]);
  }

  return { ok: true, url: publicData.publicUrl };
});
