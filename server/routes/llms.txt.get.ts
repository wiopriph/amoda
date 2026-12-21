import { buildLlmsIndex, LLMS_INDEX_PRODUCTS } from '#shared/utils/llmsText';


export default defineEventHandler(event => serveLlmsText(event, 'index', LLMS_INDEX_PRODUCTS, buildLlmsIndex));
