import { test as base, expect } from '@playwright/test';
import { captureHtmlOnFailure } from '@johnbillion/plugin-infrastructure/acceptance';
import { UserSwitchingUtils } from './user-switching.js';
import { UserSwitchingGlobalUtils } from './user-switching-global-utils.js';

type UserSwitchingFixtures = {
	userSwitching: UserSwitchingUtils;
	globalUtils: UserSwitchingGlobalUtils;
};

export const test = base.extend<UserSwitchingFixtures>( {
	userSwitching: async ( { page, globalUtils }, use ) => {
		const userSwitching = new UserSwitchingUtils( page, globalUtils );
		await use( userSwitching );
	},
	globalUtils: async ( {}, use, testInfo ) => {
		const baseURL = testInfo.project.use.baseURL!;
		const globalUtils = new UserSwitchingGlobalUtils( { baseURL, pluginSlug: 'user-switching' } );
		await use( globalUtils );
	},
} );

captureHtmlOnFailure( test );

export { expect };
