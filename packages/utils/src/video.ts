const PROVIDERS = {
	youtube: {
		pattern: /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]+)/i,
		embed: (id: string) => `https://www.youtube-nocookie.com/embed/${id}`,
	},
	vimeo: {
		pattern: /^https?:\/\/(?:www\.)?vimeo\.com\/(\d+)/i,
		embed: (id: string) => `https://player.vimeo.com/video/${id}`,
	},
} as const;

/** Provider and embed URL for a YouTube or Vimeo link, or null. From videoEmbed.js in blog, amys_kapers and front-end-testing */
export const videoEmbed = (url: string) => {
	for (const [provider, { pattern, embed }] of Object.entries(PROVIDERS)) {
		const id = url.match(pattern)?.[1];
		if (id) return { provider: provider as keyof typeof PROVIDERS, embedUrl: embed(id) };
	}
	return null;
};
