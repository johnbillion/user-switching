import { test, expect } from './utils/test-setup.js';

test.describe( 'Switch Off', () => {
	let sharedPostId: string;
	let commentPostId: string;

	test.beforeAll( async ( { globalUtils } ) => {
		globalUtils.installWordPress();
		// Create a shared post for tests that need it
		sharedPostId = globalUtils.runWPCLICommand( 'post create --post_title="Test Post" --post_name="test-post" --post_status=publish --porcelain' );
		// Create a shared post for comment tests
		commentPostId = globalUtils.runWPCLICommand( 'post create --post_title="Leave a Comment" --post_name="leave-a-comment" --post_status=publish --porcelain' );
	} );

	for ( const rememberMe of [ false, true ] ) {
		test( `Switching off preserves a ${rememberMe ? 'remembered' : 'browser-only'} login`, async ( { userSwitching } ) => {
			await userSwitching.loginViaPage( 'admin', 'password', { rememberMe } );
			await userSwitching.verifyCookiePersistence( 'wordpress_logged_in_', 1, rememberMe );

			await userSwitching.switchOff();
			await userSwitching.verifyLoggedOut();
			await userSwitching.verifyCookiePersistence( 'wordpress_user_sw_', 2, rememberMe );
		} );
	}

	test( 'Switch off from dashboard and back from front end', {
		annotation: {
			type: 'user-story',
			description: 'As an administrator, I need to be able to switch off, in order to view the site without logging out completely'
		}
	}, async ( {
		page,
		userSwitching,
	} ) => {
		// Login as admin
		await userSwitching.loginViaPage( 'admin', 'password' );
		await userSwitching.visitAdminPage( '/' );

		// Switch off
		await userSwitching.switchOff();
		expect( page.url() ).toContain( '/?switched_off=true' );
		await userSwitching.verifyLoggedOut();

		// Switch back to admin
		await userSwitching.switchBackTo( 'admin' );
		expect( page.url() ).toContain( '/?user_switched=true&switched_back=true' );
		await userSwitching.verifyLoggedInAs( 'admin' );
	} );

	test( 'Front end is not cached while switched off', {
		annotation: {
			type: 'user-story',
			description: 'As an administrator, I need pages that show my name while switched off to not be stored in a shared page cache'
		}
	}, async ( {
		page,
		admin,
		userSwitching,
	} ) => {
		const loggedOutResponse = await page.goto( '/' );
		expect( loggedOutResponse?.headers()['cache-control'] ?? '' ).not.toContain( 'no-cache' );

		// Login as admin
		await userSwitching.loginViaPage( 'admin', 'password' );
		await admin.visitAdminPage( '/' );

		// Switch off
		await userSwitching.switchOff();
		await userSwitching.verifyLoggedOut();

		const switchedOffResponse = await page.goto( '/' );
		expect( switchedOffResponse?.headers()['cache-control'] ).toContain( 'no-cache' );
		expect( switchedOffResponse?.headers()['cache-control'] ).toContain( 'max-age=0' );
	} );

	test( 'Switch off from dashboard and back from login screen', {
		annotation: {
			type: 'user-story',
			description: 'As an administrator, I need to be able to switch off, in order to view the site without logging out completely'
		}
	}, async ( {
		page,
		userSwitching,
	} ) => {
		// Login as admin
		await userSwitching.loginViaPage( 'admin', 'password' );
		await userSwitching.visitAdminPage( '/' );

		// Switch off
		await userSwitching.switchOff();
		expect( page.url() ).toContain( '/?switched_off=true' );
		await userSwitching.verifyLoggedOut();

		// Go to login page
		await page.goto( '/wp-login.php' );

		// Switch back to admin
		await userSwitching.switchBackTo( 'admin' );
		expect( page.url() ).toContain( '/wp-admin/users.php' );
		await userSwitching.seeAdminSuccessNotice( 'Switched back to admin.' );
		await userSwitching.verifyLoggedInAs( 'admin' );
	} );

	test( 'Switch off from published post editing screen', {
		annotation: {
			type: 'user-story',
			description: 'As an administrator, I need to be able to switch off, in order to view the site without logging out completely'
		}
	}, async ( {
		page,
		userSwitching,
	} ) => {
		// Login as admin
		await userSwitching.loginViaPage( 'admin', 'password' );
		await userSwitching.visitAdminPage( '/' );

		// Prepare block editor
		await userSwitching.prepareBlockEditor();

		// Edit the shared post
		await userSwitching.visitAdminPage( 'post.php', `post=${sharedPostId}&action=edit` );

		// Switch off
		await userSwitching.switchOff();
		expect( page.url() ).toContain( '/test-post/?switched_off=true' );
		await userSwitching.verifyLoggedOut();
	} );

	test( 'Switch off from draft post editing screen', {
		annotation: {
			type: 'user-story',
			description: 'As an administrator, I need to be able to switch off, in order to view the site without logging out completely'
		}
	}, async ( {
		page,
		userSwitching,
		globalUtils,
	} ) => {
		// Login as admin
		await userSwitching.loginViaPage( 'admin', 'password' );
		await userSwitching.visitAdminPage( '/' );

		// Create a draft post
		const postId = globalUtils.runWPCLICommand( 'post create --post_title="Draft Post" --post_status=draft --porcelain' );

		// Prepare block editor
		await userSwitching.prepareBlockEditor();

		// Edit the post
		await userSwitching.visitAdminPage( 'post.php', `post=${postId}&action=edit` );

		// Switch off
		await userSwitching.switchOff();
		expect( page.url() ).toContain( '/?switched_off=true' );
		await userSwitching.verifyLoggedOut();
	} );

	test( 'Switch off from term editing screen', {
		annotation: {
			type: 'user-story',
			description: 'As an administrator, I need to be able to switch off, in order to view the site without logging out completely'
		}
	}, async ( {
		page,
		userSwitching,
		globalUtils,
	} ) => {
		// Login as admin
		await userSwitching.loginViaPage( 'admin', 'password' );
		await userSwitching.visitAdminPage( '/' );

		// Create a category
		const termId = globalUtils.runWPCLICommand( 'term create category "Hello Category" --slug=hello --porcelain' );

		// Edit the term
		await userSwitching.visitAdminPage( 'term.php', `taxonomy=category&tag_ID=${termId}` );

		// Switch off
		await userSwitching.switchOff();
		expect( page.url() ).toContain( '/category/hello/?switched_off=true' );
		await userSwitching.verifyLoggedOut();
	} );

	test( 'Switch off from user editing screen', {
		annotation: {
			type: 'user-story',
			description: 'As an administrator, I need to be able to switch off, in order to view the site without logging out completely'
		}
	}, async ( {
		page,
		userSwitching,
		globalUtils,
	} ) => {
		// Login as admin
		await userSwitching.loginViaPage( 'admin', 'password' );
		await userSwitching.visitAdminPage( '/' );

		// Create a user
		globalUtils.createUser( 'example', 'editor', {
			name: 'Example User',
		} );
		const userId = globalUtils.getUserIdByUsername( 'example' );

		// Edit the user
		await userSwitching.visitAdminPage( 'user-edit.php', `user_id=${userId}` );

		// Switch off
		await userSwitching.switchOff();
		expect( page.url() ).toContain( '/author/example/?switched_off=true' );
		await userSwitching.verifyLoggedOut();
	} );

	test( 'Switch off from approved comment editing screen', {
		annotation: {
			type: 'user-story',
			description: 'As an administrator, I need to be able to switch off, in order to view the site without logging out completely'
		}
	}, async ( {
		page,
		userSwitching,
		globalUtils,
	} ) => {
		// Login as admin
		await userSwitching.loginViaPage( 'admin', 'password' );
		await userSwitching.visitAdminPage( '/' );

		// Create an approved comment on the shared post
		const commentId = globalUtils.runWPCLICommand( `comment create --comment_post_ID=${commentPostId} --comment_content="Great post!" --comment_approved=1 --porcelain` );

		// Edit the comment
		await userSwitching.visitAdminPage( 'comment.php', `action=editcomment&c=${commentId}` );

		// Switch off
		await userSwitching.switchOff();
		expect( page.url() ).toContain( `/leave-a-comment/?switched_off=true#comment-${commentId}` );
		await userSwitching.verifyLoggedOut();
	} );

	test( 'Switch off from unapproved comment editing screen', {
		annotation: {
			type: 'user-story',
			description: 'As an administrator, I need to be able to switch off, in order to view the site without logging out completely'
		}
	}, async ( {
		page,
		userSwitching,
		globalUtils,
	} ) => {
		// Login as admin
		await userSwitching.loginViaPage( 'admin', 'password' );
		await userSwitching.visitAdminPage( '/' );

		// Create an unapproved comment on the shared post
		const commentId = globalUtils.runWPCLICommand( `comment create --comment_post_ID=${commentPostId} --comment_content="Pending comment" --comment_approved=0 --porcelain` );

		// Edit the comment
		await userSwitching.visitAdminPage( 'comment.php', `action=editcomment&c=${commentId}` );

		// Switch off
		await userSwitching.switchOff();
		expect( page.url() ).toContain( '/leave-a-comment/?switched_off=true' );
		await userSwitching.verifyLoggedOut();
	} );
} );
