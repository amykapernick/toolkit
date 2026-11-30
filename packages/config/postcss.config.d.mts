import type { AcceptedPlugin } from 'postcss';

export declare const formatVariables: <T extends Record<string, string>>(variables: T) => T;

declare const config: (options?: { variables?: Record<string, string> }) => { plugins: AcceptedPlugin[] };
export default config;
