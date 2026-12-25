define(["doh", "../scaler/linear"], function(doh, linear){

	function ticks(min, max){
		var kwArgs = {majorTicks: true, minorTicks: true, microTicks: false},
			scaler = linear.buildScaler(min, max, 400, kwArgs);
		return linear.buildTicks(scaler, kwArgs);
	}

	doh.register("dojox.charting.tests.scaler", [
		function normalNumbers(t){
			var major = ticks(0, 100).major;
			t.is(0, major[0].value);
			t.is(100, major[major.length - 1].value);
		},
		function largeNumbers(t){
			t.t(ticks(1e15, 1e15 + 1000).major.length > 1);
		},
		function stepTooSmallForNumbers(t){
			// there is no number between 1e17 and 1e17 + 16
			t.is(null, ticks(1e17, 1e17 + 16));
			t.is(null, ticks(-1e17 - 16, -1e17));
		}
	]);
});
