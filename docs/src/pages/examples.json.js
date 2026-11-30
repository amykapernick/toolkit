import { examples } from '../examples/list.js';

/** What there is to test */
export const GET = () => Response.json(examples.map(({ component, name, id }) => ({ component, name, path: `/examples/${id}/`, root: `#example` })));
