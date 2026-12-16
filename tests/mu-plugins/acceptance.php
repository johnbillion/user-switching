<?php

// The autofocus timer on wp-login.php races Playwright filling in the login form.
add_filter( 'enable_login_autofocus', '__return_false' );

add_action( 'wp_before_admin_bar_render', function () {
	if ( get_option( 'user_switching_test_remove_my_account' ) ) {
		$GLOBALS['wp_admin_bar']->remove_menu( 'my-account' );
	}
} );
