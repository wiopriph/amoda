import wiopriph from '@wiopriph/eslint-config';


export default [
  // Файл генерирует Supabase CLI, руками его не правят
  { ignores: ['app/types/database.types.ts'] },
  ...wiopriph,
];
