import { buildLlmsFull } from '#shared/utils/llmsText';


export default defineCachedEventHandler(
  async event => sendLlmsText(event, buildLlmsFull(await loadLlmsData(event))),
  llmsCacheOptions('llms-full'),
);
