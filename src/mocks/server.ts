import { setupServer } from 'msw/node';
import { applicationsHandlers } from './handlers/applications';

export const server = setupServer(...applicationsHandlers);

