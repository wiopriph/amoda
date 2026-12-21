import { buildLlmsFull } from '#shared/utils/llmsText';


export default defineEventHandler(event => serveLlmsText(event, 'full', Infinity, buildLlmsFull));
