dojo.provide("dojox.math.tests.random");

dojo.require("dojox.math.random.Simple");
dojo.require("dojox.math.random.Secure");
dojo.require("dojox.math.random.prng4");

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
