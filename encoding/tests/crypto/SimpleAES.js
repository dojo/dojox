define(['doh', 'dojo/_base/kernel', '../../crypto/SimpleAES'], function(doh, dojo, SimpleAES){
	var message="The rain in Spain falls mainly on the plain.";
	var key="foo-bar-baz";
	var enc = null;

	tests.register("dojox.encoding.crypto.tests.SimpleAES", [
		function testAES(t){
			var dt = new Date();
			enc = SimpleAES.encrypt(message, key);
			doh.debug("Encrypt: ", new Date()-dt, "ms.");
			var dt2 = new Date();
			t.assertEqual(message, SimpleAES.decrypt(enc, key));
			doh.debug("Decrypt: ", new Date()-dt2, "ms.");
		},
		function testNonceIsNotReused(t){
			// encrypting twice in the same millisecond must not give the same nonce
			var seen = {};
			for(var i = 0; i < 200; i++){
				var nonce = SimpleAES.encrypt("a", key).split(" ")[0];
				t.assertEqual(16, nonce.length);
				t.assertFalse(seen.hasOwnProperty(nonce));
				seen[nonce] = true;
			}
		},
		function testNonceUsesPlatformCrypto(t){
			var c = dojo.global.crypto || dojo.global.msCrypto;
			if(!c || typeof c.getRandomValues != "function"){ return; }
			var saved = Math.random;
			Math.random = function(){ throw new Error("Math.random must not be used"); };
			try{
				t.assertEqual("a", SimpleAES.decrypt(SimpleAES.encrypt("a", key), key));
			}finally{
				Math.random = saved;
			}
		},
		function testDecryptTimestampNonce(t){
			// text encrypted by earlier versions, which used the time as the nonce
			t.assertEqual(message, SimpleAES.decrypt("0068e5cf8b010000 95cd176593c16b70ff9f10ed982446e1 5cd96fc2789f8cf7c9c8b5763355217f f2238e1936a6ddf93f3e35a5", key));
		},
		function testCharacterRange(t){
			var text = "\x00\x7f\x80\xe1\xff";
			t.assertEqual(text, SimpleAES.decrypt(SimpleAES.encrypt(text, key), key));

			var error;
			try{
				SimpleAES.encrypt("t\u0171r\u0151", key);
			}catch(e){
				error = e;
			}
			t.assertTrue(error instanceof Error);
		}
	]);
});
