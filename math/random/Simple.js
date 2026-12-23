define(["dojo"], function(dojo) {

	// Prefer the platform CSPRNG when present, fall back to Math.random().
	var getCrypto = function(){
		var c = typeof window != "undefined" && (window.crypto || window.msCrypto);
		return c && typeof c.getRandomValues == "function" ? c : null;
	};

	return dojo.declare("dojox.math.random.Simple", null, {
		// summary:
		//		Super simple implementation of a random number generator,
		//		which relies on crypto.getRandomValues() when available,
		//		and on Math.random() otherwise.
	
		destroy: function(){
			// summary:
			//		Prepares the object for GC. (empty in this case)
		},
	
		nextBytes: function(/* Array */ byteArray){
			// summary:
			//		Fills in an array of bytes with random numbers
			// byteArray: Array
			//		array to be filled in with random numbers, only existing
			//		elements will be filled.
			var i = 0, l = byteArray.length, c = getCrypto();
			if(c){
				// getRandomValues() accepts at most 65536 bytes per call
				while(i < l){
					var n = Math.min(l - i, 65536), buf = new Uint8Array(n);
					c.getRandomValues(buf);
					for(var j = 0; j < n; ++j){
						byteArray[i++] = buf[j];
					}
				}
				return;
			}
			for(; i < l; ++i){
				byteArray[i] = Math.floor(256 * Math.random());
			}
		}
	});
});
