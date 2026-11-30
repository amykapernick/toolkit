import { app } from '@azure/functions';

app.http(`health`, {
	methods: [`GET`],
	authLevel: `anonymous`,
	handler: () => ({ jsonBody: { ok: true } }),
});
