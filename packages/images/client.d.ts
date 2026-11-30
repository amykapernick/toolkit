/** Add "@amykapernick/images/client" to a project's types */
declare module '*?picture' {
	import type { Image } from '@amykapernick/images';

	const image: Image;
	export default image;
}
declare module '*?blur' {
	const placeholder: string;
	export default placeholder;
}
