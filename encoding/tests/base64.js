define(['doh', '../base64'], function(doh, dcb){
	var s2b = function(s){
		var b = [];
		for(var i = 0; i < s.length; ++i){
			b.push(s.charCodeAt(i));
		}
		return b;
	};

	var b2s = function(b){
		var s = [];
		dojo.forEach(b, function(c){ s.push(String.fromCharCode(c)); });
		return s.join("");
	};

	doh.register("dojox.encoding.tests.base64", [
		function testText(t){
			var msg = "The rain in Spain falls mainly on the plain.";
			t.assertEqual(msg, b2s(dcb.decode(dcb.encode(s2b(msg)))));
			t.assertEqual("Zm9v", dcb.encode(s2b("foo")));
			t.assertEqual("Zm9vYg==", dcb.encode(s2b("foob")));
			t.assertEqual("Zm9vYmE=", dcb.encode(s2b("fooba")));
			t.assertEqual(s2b("foob"), dcb.decode("Zm9vYg=="));
			t.assertEqual(s2b("fooba"), dcb.decode("Zm9vYmE="));
		},
		function testTrailingZeroBytes(t){
			var cases = [
				[1, 0], [1, 0, 0], [0], [0, 0], [0, 0, 0], [0, 0, 0, 0],
				[1, 2, 3, 0], [1, 2, 3, 0, 0], [1, 2, 3, 0, 0, 0], [255, 0], [0, 255, 0]
			];
			for(var i = 0; i < cases.length; ++i){
				t.assertEqual(cases[i], dcb.decode(dcb.encode(cases[i])));
			}
			t.assertEqual([1, 0], dcb.decode("AQA="));
			t.assertEqual([0, 0, 0], dcb.decode("AAAA"));
			t.assertEqual([], dcb.decode(""));
		},
		function testAllLengths(t){
			var data = [];
			for(var i = 0; i < 20; ++i){
				t.assertEqual(data, dcb.decode(dcb.encode(data)));
				data = data.concat(i % 3 == 0 ? 0 : i);
			}
		}
	]);
});
