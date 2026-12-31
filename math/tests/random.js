dojo.provide("dojox.math.tests.random");

dojo.require("dojox.math.random.Simple");
dojo.require("dojox.math.random.Secure");
dojo.require("dojox.math.random.prng4");
dojo.require("dojox.uuid.generateRandomUuid");

tests.register("dojox.math.tests.random",
	[
		function sanity_check_Simple(t){
			var r = new dojox.math.random.Simple(),
				a = new Array(256);
			r.nextBytes(a);
			t.f(dojo.every(a, function(x){ return x === a[0]; }));
			r.destroy();
		},
		function sanity_check_Secure(t){
			var r = new dojox.math.random.Secure(dojox.math.random.prng4),
				a = new Array(256);
			r.nextBytes(a);
			t.f(dojo.every(a, function(x){ return x === a[0]; }));
			r.destroy();
		},
		function Simple_uses_crypto(t){
			var c = window.crypto || window.msCrypto;
			if(!c || typeof c.getRandomValues != "function"){ return; }
			var orig = c.getRandomValues, calls = 0, saved = Math.random;
			c.getRandomValues = function(a){
				calls++;
				for(var i = 0; i < a.length; i++){ a[i] = 7; }
				return a;
			};
			Math.random = function(){ throw new Error("Math.random must not be used"); };
			try{
				var r = new dojox.math.random.Simple(), a = new Array(70000);
				r.nextBytes(a);
				t.t(calls >= 2); // chunked at 65536 bytes
				t.is(7, a[0]);
				t.is(7, a[69999]);
				r.destroy();
			}finally{
				Math.random = saved;
				if(orig === Object.getPrototypeOf(c).getRandomValues){
					delete c.getRandomValues;
				}else{
					c.getRandomValues = orig;
				}
			}
		},
		function Secure_works_without_a_document(t){
			// as in a Web Worker
			var doc = dojo.doc;
			dojo.doc = null;
			try{
				var r = new dojox.math.random.Secure(dojox.math.random.prng4), a = new Array(256);
				r.nextBytes(a);
				t.f(dojo.every(a, function(x){ return x === a[0]; }));
				r.destroy();
			}finally{
				dojo.doc = doc;
			}
		},
		function Secure_and_uuid_use_the_crypto_of_dojo_global(t){
			// dojo.global isn't window in a Web Worker or in Node
			var global = dojo.global, calls = 0, saved = Math.random;
			dojo.global = { crypto: { getRandomValues: function(a){
				calls++;
				for(var i = 0; i < a.length; i++){ a[i] = 7; }
				return a;
			} } };
			Math.random = function(){ throw new Error("Math.random must not be used"); };
			try{
				var r = new dojox.math.random.Secure(dojox.math.random.prng4, true);
				t.is(1, calls);
				r.destroy();
				t.is("00000007-0000-4007-8000-000700000007", dojox.uuid.generateRandomUuid());
				t.is(5, calls);
			}finally{
				Math.random = saved;
				dojo.global = global;
			}
		},
		function Secure_seeds_from_crypto(t){
			var c = window.crypto || window.msCrypto;
			if(!c || typeof c.getRandomValues != "function"){ return; }
			var orig = c.getRandomValues, calls = 0, saved = Math.random;
			c.getRandomValues = function(a){
				calls++;
				for(var i = 0; i < a.length; i++){ a[i] = 0; }
				return a;
			};
			Math.random = function(){ throw new Error("Math.random must not be used"); };
			try{
				var r = new dojox.math.random.Secure(dojox.math.random.prng4, true);
				t.is(1, calls);
				r.destroy();
			}finally{
				Math.random = saved;
				if(orig === Object.getPrototypeOf(c).getRandomValues){
					delete c.getRandomValues;
				}else{
					c.getRandomValues = orig;
				}
			}
		}
	]
);
