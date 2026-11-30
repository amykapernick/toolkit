const PROVIDERS = {
	youtube: {
		pattern: /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]+)/i,
		embed: (id) => `https://www.youtube-nocookie.com/embed/${id}`,
	},
	vimeo: {
		pattern: /^https?:\/\/(?:www\.)?vimeo\.com\/(\d+)/i,
		embed: (id) => `https://player.vimeo.com/video/${id}`,
	},
};

/** Provider and embed URL for a YouTube or Vimeo link, or null */
export const videoEmbed = (url) => {
	for (const [provider, { pattern, embed }] of Object.entries(PROVIDERS)) {
		const id = url.match(pattern)?.[1];
		if (id) return { provider, embedUrl: embed(id) };
	}
	return null;
};
