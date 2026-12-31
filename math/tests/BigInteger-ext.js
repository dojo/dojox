dojo.provide("dojox.math.tests.BigInteger-ext");

dojo.require("dojox.math.BigInteger-ext");

tests.register("dojox.math.tests.BigInteger-ext",
	[
		function sanity_check(t){
			var x = new dojox.math.BigInteger("abcd1234", 16),
				y = new dojox.math.BigInteger("beef", 16),
				z = x.mod(y);
			t.is("b60c", z.toString(16));
		},
		function constructor_array(t){
			var x = new dojox.math.BigInteger([0, -1, -1, -1]);

			t.is(1, x.t)
		},
		function constructor_base10(t){
			var x = new dojox.math.BigInteger("10", 10);

			t.is("10", x.toString(10))
		},
		function constructor_without_arg(t){
			var x = new dojox.math.BigInteger("100");

			t.is("100", x.toString())
		},
		function minus_one_num_bytes(t){
			var x = new dojox.math.BigInteger("-1", 10);

			t.is(1, x.t)
		},
		function compare_pl0(t){
			var x = new dojox.math.BigInteger("18446744073709551616"),
				y = new dojox.math.BigInteger("18446744073709551616"),
				z = x.compareTo(y);

				t.is("0", z);
		},
		function compare_pl1(t){
			var x = new dojox.math.BigInteger("9223372036854775807"),
				y = new dojox.math.BigInteger("9223372036854775808"),
				z = x.compareTo(y);

				t.is("-1", z);
		},
		function compare_pl2(t){
			var x = new dojox.math.BigInteger("2147483647"),
				y = new dojox.math.BigInteger("65535"),
				z = x.compareTo(y);

				t.is("1", z);
		},
		function compare_pl3(t){
			var x = new dojox.math.BigInteger("65535"),
				y = new dojox.math.BigInteger("2147483647"),
				z = x.compareTo(y);

				t.is("-1", z);
		},
		function compare_mi0(t){
			var x = new dojox.math.BigInteger("-9223372036854775809"),
				y = new dojox.math.BigInteger("-9223372036854775809"),
				z = x.compareTo(y);

				t.is("0", z);
		},
		function compare_mi1(t){
			var x = new dojox.math.BigInteger("-9223372036854775808"),
				y = new dojox.math.BigInteger("-9223372036854775809"),
				z = x.compareTo(y);

				t.is("1", z);
		},
		function compare_mi2(t){
			var x = new dojox.math.BigInteger("-32768"),
				y = new dojox.math.BigInteger("-9223372036854775808"),
				z = x.compareTo(y);

				t.is("1", z);
		},
		function compare_mi3(t){
			var x = new dojox.math.BigInteger("-2147483648"),
				y = new dojox.math.BigInteger("-32768"),
				z = x.compareTo(y);

				t.is("-1", z);
		},
		function compare_mi1_mi1(t){
			var x = new dojox.math.BigInteger("-1"),
				y = new dojox.math.BigInteger("-1"),
				z = x.compareTo(y);

				t.is("0", z);
		},
		function compare_mi1_mi2(t){
			var x = new dojox.math.BigInteger("-1"),
				y = new dojox.math.BigInteger("-2"),
				z = x.compareTo(y);

				t.is("1", z);
		}
		,
		function compare_mi2_mi1(t){
			var x = new dojox.math.BigInteger("-2"),
				y = new dojox.math.BigInteger("-1"),
				z = x.compareTo(y);

				t.is("-1", z);
		},
		function isProbablePrime_primes(t){
			// 2^127-1, 2^521-1 and the smallest numbers that reach the Miller-Rabin test
			var one = dojox.math.BigInteger.ONE;
			t.t(one.shiftLeft(127).subtract(one).isProbablePrime(50));
			t.t(one.shiftLeft(521).subtract(one).isProbablePrime(20));
			t.t(new dojox.math.BigInteger("521").isProbablePrime(50));
			t.t(new dojox.math.BigInteger("65537").isProbablePrime(50));
		},
		function isProbablePrime_composites(t){
			var one = dojox.math.BigInteger.ONE;
			t.f(one.shiftLeft(127).add(one).isProbablePrime(50));
			t.f(new dojox.math.BigInteger("272483").isProbablePrime(50)); // 521 * 523
		},
		function isProbablePrime_fixed_bases(t){
			// p * (313 * (p - 1) + 1) * (353 * (p - 1) + 1), a product of three primes by F. Arnault (1995).
			// It passes the Miller-Rabin test for every prime base below 307.
			var n = new dojox.math.BigInteger(
				"204b212272807927b357671aefdd4b4b7a0f12749625cd71b549d6b8b9895e97fcf9fadcaf26c618da83c9ec7f6b39020661" +
				"ba422e6c820ac14d3b8329d6c71d16a1953afd60a0aa4c63019f9c29c08d05b0c4fcd041febeaa5b0e8475e6e96cc49478ef" +
				"6e9ae877b4d3be8107bd3c64b35ebc7f2bd719c6417207aaec2151812719b5b5bae64562bcd2ed44177a2ac314a44f344df4" +
				"a12e0d4fb8ff99c4099bfc77924b2b", 16);
			t.f(n.isProbablePrime(120));
		}
	]
);