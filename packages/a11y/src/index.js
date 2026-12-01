export { credentials, siteFetch } from './auth.js';
export { a11yConfig, screens } from './config.js';
export { a11ySuite } from './suite.js';
export { expectNoAxeViolations, expectNoIssues, formatViolations, gotoPage, note, runAxe, wcagTags } from './checks.js';
export { install } from './browser.js';
export { measureContrast, hideText } from './contrast.js';
export { measureIndicator, clipFor } from './focus.js';
export { dashboardContent, renderDashboard } from './dashboard.js';
export { addRun, emptyHistory } from './history.js';
export { exampleTargets, pageTargets, runPa11y, storybookTargets } from './pa11y.js';

/**
 * @typedef {object} Pa11yConfig
 * @property {{ url: string, name?: string, looks?: Record<string, string>[] }[]} [storybooks] tests each story, in each look
 * @property {{ url: string, list: string, name?: string, looks?: Record<string, string>[] }[]} [examples] tests pages that each have one component, from a JSON list
 * @property {{ url: string, name?: string, paths: string[] }[]} [pages] tests whole pages
 * @property {string} [command] what serves them, if they aren't already running
 * @property {'AA' | 'AAA'} [level]
 * @property {string[]} [ignore] codes to leave out
 * @property {string} [title] of the dashboard
 * @property {string} [repository] like amykapernick/toolkit, to link commits
 * @property {string} [out] the dashboard's folder
 */
