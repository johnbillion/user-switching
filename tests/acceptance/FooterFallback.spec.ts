import { test, expect } from './utils/test-setup.js';

test.describe( 'Footer fallback', () => {
	test.beforeAll( async ( { globalUtils } ) => {
		globalUtils.installWordPress();
		globalUtils.runWPCLICommand( 'user create editor editor@example.com --role=editor --display_name="editor" --user_pass=password' );
	} );

	test( 'Footer link is not shown when the toolbar contains the switch back link', async ( {
		page,
		userSwitching,
	} ) => {
		await userSwitching.loginViaPage( 'admin', 'password' );
		await userSwitching.switchToUser( 'editor' );

		await page.goto( '/' );

		await expect( page.locator( '#wp-admin-bar-switch-back' ) ).toHaveCount( 1 );
		await expect( page.locator( '#user_switching_switch_on' ) ).toHaveCount( 0 );
	} );

	test( 'Footer link is shown when the toolbar account menu is removed', {
		annotation: {
			type: 'issue',
			description: 'https://github.com/johnbillion/user-switching/issues/303'
		}
	}, async ( {
		page,
		globalUtils,
		userSwitching,
	} ) => {
		await userSwitching.loginViaPage( 'admin', 'password' );
		await userSwitching.switchToUser( 'editor' );

		globalUtils.runWPCLICommand( 'option update user_switching_test_remove_my_account 1' );

		await page.goto( '/' );

		await expect( page.locator( '#wpadminbar' ) ).toBeVisible();
		await expect( page.locator( '#wp-admin-bar-switch-back' ) ).toHaveCount( 0 );

		const switchBackLink = page.locator( '#user_switching_switch_on a' );
		await expect( switchBackLink ).toContainText( 'Switch back to admin' );

		await switchBackLink.click();
		expect( page.url() ).toContain( '/?user_switched=true&switched_back=true' );

		globalUtils.runWPCLICommand( 'option delete user_switching_test_remove_my_account' );
		await page.reload();
		await userSwitching.verifyLoggedInAs( 'admin' );
	} );
} );
