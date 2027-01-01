define([
	"dojo/_base/kernel",
	"dojo/_base/declare",
	"../../math/BigInteger",
	"../../math/random/Simple"
], function(kernel, declare, BigInteger, Simple) {

	kernel.experimental("dojox.encoding.crypto.RSAKey");

// Copyright (c) 2005  Tom Wu
// All Rights Reserved.
// See "LICENSE-BigInteger" in dojox.math for details.

	var defaultRngf = function(){ return new Simple(); };

	// PKCS#1 (type 2, random) pad input string s to n bytes, and return a bigint
	function pkcs1pad2(s, n, rngf) {
		if(n < s.length + 11) {
			throw new Error("Message too long for RSA");
		}
		var ba = new Array(n);
		var i = s.length;
		while(i && n) ba[--n] = s.charCodeAt(--i);
		ba[--n] = 0;
		var rng = rngf();
		var x = [0];
		while(n > 2) { // random non-zero pad
			x[0] = 0;
			while(x[0] == 0) rng.nextBytes(x);
			ba[--n] = x[0];
		}
		ba[--n] = 2;
		ba[--n] = 0;
		rng.destroy();
		return new BigInteger(ba);
	}

	return declare("dojox.encoding.crypto.RSAKey", null, {
		constructor: function(rngf){
			// summary:
			//		"empty" RSA key constructor
			// rndf: Function?
			//		function that returns an instance of a random number generator
			//		(see dojox.math.random for details)
			this.rngf = rngf || defaultRngf;
			this.e = 0;
			this.n = this.d = this.p = this.q = this.dmp1 = this.dmq1 = this.coeff = null;
		},

		_checkExponent: function(e){
			// summary:
			//		Returns the public exponent e, or throws an Error if encrypt() can't use it.
			//		For 1 and NaN modPowInt() returns the padded text itself, and for 0 and
			//		numbers above 32 bits it always returns 1. Even exponents can't be decrypted.
			if(!(e >= 3 && e <= 0xffffffff && e % 2 == 1)){
				throw new Error("Invalid RSA public key");
			}
			return e;
		},

		setPublic: function(N, E){
			// summary:
			//		Set the public key fields N and e from hex strings.
			//		Throws an Error if e isn't an odd number from 3 to 0xffffffff.
			if(N && E && N.length && E.length) {
				this.e = this._checkExponent(parseInt(E, 16));
				this.n = new BigInteger(N, 16);
			}else{
				throw new Error("Invalid RSA public key");
			}
		},

		encrypt: function(text){
			// summary:
			//		Return the PKCS#1 RSA encryption of text as a hex string with the
			//		length of the modulus.  Throws an Error if text has characters
			//		above 0xFF, encode such text (as UTF-8 for example) first.
			if(/[^\x00-\xff]/.test(text)){
				throw new Error("RSAKey can only encrypt characters up to 0xFF");
			}
			// setPrivate() doesn't check e, because decrypt() doesn't need it
			this._checkExponent(this.e);
			var length = (this.n.bitLength() + 7) >> 3;
			var m = pkcs1pad2(text, length, this.rngf);
			if(!m){
				return null;
			}
			var c = m.modPowInt(this.e, this.n);
			if(!c){
				return null;
			}
			var h = c.toString(16);
			while(h.length < length * 2){
				h = "0" + h;
			}
			return h;
		}
	});
});
