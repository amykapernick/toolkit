/** Add "@amykapernick/images/client" to a project's types */
declare module '*?picture' {
	const image: import('./src/picture.js').Image;
	export default image;
}
declare module '*?blur' {
	const placeholder: string;
	export default placeholder;
}
