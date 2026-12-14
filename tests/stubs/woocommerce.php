<?php declare(strict_types = 1);

// A stand-in for the `WC()` function so tests can control what it returns, including values that
// aren't a WooCommerce instance as some plugins define their own `WC()` function.
if ( ! function_exists( 'WC' ) ) {
	/**
	 * @return mixed
	 */
	function WC() {
		return $GLOBALS['user_switching_test_wc'] ?? null;
	}
}
