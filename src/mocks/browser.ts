import { setupWorker } from 'msw/browser';
import { applicationsHandlers } from './handlers/applications';

export const worker = setupWorker(...applicationsHandlers);

