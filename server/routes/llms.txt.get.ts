import { buildLlmsIndex, LLMS_INDEX_PRODUCTS } from '#shared/utils/llmsText';


export default defineCachedEventHandler(
  async event => sendLlmsText(event, buildLlmsIndex(await loadLlmsData(event, LLMS_INDEX_PRODUCTS))),
  llmsCacheOptions('llms-index'),
);
