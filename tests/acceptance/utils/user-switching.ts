import { PageUtils } from '@johnbillion/plugin-infrastructure/acceptance';

export class UserSwitchingUtils extends PageUtils {
	/**
	 * Switch to the specified user
	 */
	async switchToUser( username: string ) {
		const userId = this.globalUtils.getUserIdByUsername( username );
		await this.visitAdminPage( 'user-edit.php', `user_id=${userId}` );
		await this.page.locator( '#user_switching_switcher' ).click();
	}

	/**
	 * Switch off
	 */
	async switchOff() {
		await this.page.hover( '#wp-admin-bar-my-account' );
		await this.page.locator( 'text=Switch Off' ).click();
	}

	/**
	 * Switch back to the original user
	 */
	async switchBackTo( userLogin: string, lang: string = 'en-US' ) {
		const displayName = this.globalUtils.getUserDisplayName( userLogin );

		// Try to hover over the admin bar account area to open the dropdown if it exists
		// This is optional as the admin bar may not be present on all pages
		try {
			await this.page.hover( '#wp-admin-bar-my-account', { timeout: 2000 } );
		} catch ( error ) {
			// Admin bar not found or not needed, continue without hover
		}

		// Get the expected text format - just "Switch back to DisplayName"
		let expectedText: string;
		switch ( lang ) {
			case 'it-IT':
				expectedText = `Passa di nuovo a ${displayName}`;
				break;
			case 'en-US':
			default:
				expectedText = `Switch back to ${displayName}`;
				break;
		}

		// Use Playwright's getByText which is more reliable than text= selector
		// Get the first visible link with the expected text
		await this.page.getByText( expectedText ).first().click();
	}
}
