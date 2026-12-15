/* eslint-disable camelcase */
import { randomUUID } from 'node:crypto';
import { serverSupabaseServiceRole } from '#supabase/server';
import { assertAdmin } from '~~/server/utils/assertAdmin';
import { assertUploadedJpeg } from '~~/server/utils/uploads';
import { getStoragePath } from '~~/server/utils/storagePath';


const BUCKET = 'categories';

export default defineEventHandler(async (event) => {
  await assertAdmin(event);

  const client = await serverSupabaseServiceRole(event);
  const form = await readMultipartFormData(event);
  const categoryId = Number(form?.find(part => part.name === 'category_id')?.data?.toString());
  const file = form?.find(part => part.name === 'file' && part.filename);

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Category ID required' });
  }

  assertUploadedJpeg(file, 600 * 1024);

  const { data: category, error: categoryError } = await client
    .from('categories')
    .select('og_image')
    .eq('id', categoryId)
    .maybeSingle();

  if (categoryError) {
    throw createError({ statusCode: 500, statusMessage: categoryError.message });
  }

  if (!category) {
    throw createError({ statusCode: 404, statusMessage: 'Category not found' });
  }

  // Новое имя на каждую версию: мессенджеры кэшируют превью по адресу
  const storagePath = `og/${categoryId}-${randomUUID()}.jpg`;

  const { error: uploadError } = await client
    .storage.from(BUCKET)
    .upload(storagePath, file!.data, {
      contentType: 'image/jpeg',
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw createError({ statusCode: 500, statusMessage: uploadError.message });
  }

  const { data: publicData } = client.storage.from(BUCKET).getPublicUrl(storagePath);

  const { error: updateError } = await client
    .from('categories')
    .update({ og_image: publicData.publicUrl })
    .eq('id', categoryId);

  if (updateError) {
    await client.storage.from(BUCKET).remove([storagePath]);

    throw createError({ statusCode: 500, statusMessage: updateError.message });
  }

  const previousPath = getStoragePath(category.og_image, BUCKET);

  if (previousPath) {
    await client.storage.from(BUCKET).remove([previousPath]);
  }

  return { ok: true, url: publicData.publicUrl };
});
