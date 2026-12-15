<?php declare(strict_types = 1);

namespace UserSwitching\Tests;

require_once dirname( __DIR__ ) . '/stubs/woocommerce.php';

/**
 * @covers \user_switching::forget_woocommerce_session
 */
final class WooCommerceTest extends Test {
	public function tear_down(): void {
		unset( $GLOBALS['user_switching_test_wc'] );

		parent::tear_down();
	}

	/**
	 * @return array<string, array{0: mixed}>
	 */
	public function dataUnexpectedWooCommerceValues(): array {
		return [
			'false' => [ false ],
			'null' => [ null ],
			'string' => [ 'WooCommerce' ],
			'object without session' => [ new \stdClass() ],
			'object with null session' => [ (object) [ 'session' => null ] ],
			'object with non-object session' => [ (object) [ 'session' => false ] ],
			'object with session without forget_session' => [ (object) [ 'session' => new \stdClass() ] ],
		];
	}

	/**
	 * @dataProvider dataUnexpectedWooCommerceValues
	 * @param mixed $wc
	 */
	public function testSwitchingIsUnaffectedByUnexpectedWooCommerceValues( $wc ): void {
		$GLOBALS['user_switching_test_wc'] = $wc;

		wp_set_current_user( self::$testers['admin']->ID );

		$user = switch_to_user( self::$users['author']->ID );

		self::assertInstanceOf( \WP_User::class, $user );
		self::assertSame( self::$users['author']->ID, get_current_user_id() );

		$user = switch_to_user( self::$testers['admin']->ID, false, false );

		self::assertInstanceOf( \WP_User::class, $user );
		self::assertSame( self::$testers['admin']->ID, get_current_user_id() );
	}

	public function testWooCommerceSessionIsForgottenWhenSwitching(): void {
		$session = new class() {
			public int $forgotten = 0;

			public function forget_session(): void {
				$this->forgotten++;
			}
		};

		$GLOBALS['user_switching_test_wc'] = (object) [
			'session' => $session,
		];

		wp_set_current_user( self::$testers['admin']->ID );

		switch_to_user( self::$users['author']->ID );

		self::assertSame( 1, $session->forgotten );

		switch_to_user( self::$testers['admin']->ID, false, false );

		self::assertSame( 1, did_action( 'switch_back_user' ) );
		self::assertSame( 2, $session->forgotten );
	}
}
