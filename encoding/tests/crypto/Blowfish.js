define(['doh', '../../crypto/Blowfish'], function(doh, Blowfish){
	var message="The rain in Spain falls mainly on the plain.";
	var key="foobar";
	var base64Encrypted="WI5J5BPPVBuiTniVcl7KlIyNMmCosmKTU6a/ueyQuoUXyC5dERzwwdzfFsiU4vBw";

	var modes=dojox.encoding.crypto.cipherModes;
	var types=dojox.encoding.crypto.outputTypes;
	// three equal blocks
	var blocks="AAAAAAAAAAAAAAAAAAAAAAAA";

	function encryptHex(mode, iv){
		return Blowfish.encrypt(blocks, "0123456789abcdef", {outputType: types.Hex, cipherMode: mode, iv: iv});
	}

	function resetIV(){
		Blowfish.setIV("0000000000000000", types.Hex);
	}

	tests.register("dojox.encoding.crypto.tests.Blowfish", [
		function testEncrypt(t){
			var dt=new Date();
			t.assertEqual(base64Encrypted, Blowfish.encrypt(message, key));
			doh.debug("testEncrypt: ", new Date()-dt, "ms.");
		},
		function testDecrypt(t){
			var dt=new Date();
			t.assertEqual(message, Blowfish.decrypt(base64Encrypted, key));
			doh.debug("testDecrypt: ", new Date()-dt, "ms.");
		},
		function testShortMessage(t){
			var msg="pass";
			var pwd="foobar";
			var dt=new Date();
			var enc=Blowfish.encrypt(msg, pwd);
			var dec=Blowfish.decrypt(enc, pwd);
			t.assertEqual(dec, msg);
			doh.debug("testShortMessage: ", new Date()-dt, "ms.");
		},
		function testCharacterRange(t){
			var text="\x00\x7f\x80\xe1\xff";
			t.is(text, Blowfish.decrypt(Blowfish.encrypt(text, key), key));
			t.e(Error, Blowfish, "encrypt", ["abc\u0161efgh", key]);
			// characters of the key still count modulo 0x100, or old data couldn't be decrypted
			t.is(Blowfish.encrypt(message, "a"), Blowfish.encrypt(message, "\u0161"));
		},
		{
			name: "testCBC",
			runTest: function(t){
				// expected value: openssl enc -bf-cbc
				Blowfish.setIV("0123456789abcdef", types.Hex);
				var enc=encryptHex(modes.CBC);
				t.is("265cd30bf5300bb5394d9da8ed511b960dcaab2faa91d097fa2c08ac17155825", enc);
				t.is(blocks, Blowfish.decrypt(enc, "0123456789abcdef", {outputType: types.Hex, cipherMode: modes.CBC}));
			},
			tearDown: resetIV
		},
		function testCBCWithIVArgument(t){
			var iv=[0x01, 0x23, 0x45, 0x67, 0x89, 0xab, 0xcd, 0xef];
			var enc=encryptHex(modes.CBC, iv);
			t.is("265cd30bf5300bb5394d9da8ed511b960dcaab2faa91d097fa2c08ac17155825", enc);
			t.is(blocks, Blowfish.decrypt(enc, "0123456789abcdef", {outputType: types.Hex, cipherMode: modes.CBC, iv: iv}));
			// only used for that call
			t.is("0000000000000000", Blowfish.getIV(types.Hex));
			t.e(Error, {f: encryptHex}, "f", [modes.CBC, [1, 2, 3]]);
			t.e(Error, {f: encryptHex}, "f", [modes.CBC, "0123456789abcdef"]);
		},
		function testUnsupportedModes(t){
			// must not fall back to ECB, where equal blocks look the same
			for(var name in modes){
				if(name != "ECB" && name != "CBC"){
					t.e(Error, {f: encryptHex}, "f", [modes[name]]);
				}
			}
		},
		function testDecryptOldData(t){
			// written by encrypt() when it still used ECB for these modes
			t.is(blocks, Blowfish.decrypt(encryptHex(modes.ECB), "0123456789abcdef", {outputType: types.Hex, cipherMode: modes.CTR}));
		},
		{
			name: "testGetIV",
			runTest: function(t){
				Blowfish.setIV("0123456789abcdef", types.Hex);
				t.is("0123456789abcdef", Blowfish.getIV(types.Hex));
				t.is([0x01, 0x23, 0x45, 0x67, 0x89, 0xab, 0xcd, 0xef], Blowfish.getIV(types.Raw));
				t.is("\x01\x23\x45\x67\x89\xab\xcd\xef", Blowfish.getIV(types.String));
				var enc=encryptHex(modes.CBC);
				for(var name in types){
					var saved=Blowfish.getIV(types[name]);
					resetIV();
					Blowfish.setIV(saved, types[name]);
					t.is(enc, encryptHex(modes.CBC), name);
				}
			},
			tearDown: resetIV
		},
		{
			name: "testInvalidIV",
			runTest: function(t){
				// these became an IV of zeros, completely or in part
				t.e(Error, Blowfish, "setIV", [""]);
				t.e(Error, Blowfish, "setIV", ["01234567", types.Hex]);
				t.e(Error, Blowfish, "setIV", ["not hex digits!!", types.Hex]);
				t.e(Error, Blowfish, "setIV", [[1, 2, 3, 4, 5, 6, 7], types.Raw]);
				t.is("0000000000000000", Blowfish.getIV(types.Hex));
			},
			tearDown: resetIV
		}
	]);
});
