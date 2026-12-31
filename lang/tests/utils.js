define(["doh", "dojo/_base/kernel", "dojo/has", "dojox/lang/utils"], function(doh, kernel, has, utils){

	doh.register("dojox.lang.tests.utils", [
		function coerceText(t){
			t.is(5, utils.coerceType(1, "5"));
			t.is(0.5, utils.coerceType(1, ".5"));
			t.is("5", utils.coerceType("", "5"));
			t.is(true, utils.coerceType(false, "true"));
			t.is(false, utils.coerceType(true, "false"));
			t.is([0, 0, 0, 0.3], utils.coerceType([], "[0, 0, 0, .3]"));
			t.is({color: "red", width: 2}, utils.coerceType({}, "{color: 'red', 'width': 2}"));
			t.is(null, utils.coerceType(null, "null"));
		},
		function coerceExpression(t){
			t.is(3, utils.coerceType(1, "1 + 2"));
			t.is(10, utils.coerceType(null, "function(x){ return x * 2; }")(5));
		},
		{
			name: "coerceNameOfGlobal",
			setUp: function(){
				// "source" and "text" are also names of local variables in dojox/lang/utils
				kernel.global.source = [1, 2];
				kernel.global.text = {values: [3]};
			},
			runTest: function(t){
				t.t(utils.coerceType([], "source") === kernel.global.source, "source");
				t.t(utils.coerceType([], " text.values ") === kernel.global.text.values, "text.values");
			},
			tearDown: function(){
				kernel.global.source = kernel.global.text = undefined;
			}
		},
		{
			name: "coerceWithLateFlag",
			setUp: function(){
				this.flag = has("csp-restrictions");
				has.add("csp-restrictions", true, true, true);
			},
			runTest: function(t){
				t.is(5, utils.coerceType(1, "5"));
				t.is({color: "red"}, utils.coerceType({}, "{color: 'red'}"));
			},
			tearDown: function(){
				has.add("csp-restrictions", this.flag, true, true);
			}
		},
		function coerceValue(t){
			// what isn't text is used as it is
			var fn = function(){ return fn; }, list = ["after-centered", "before-centered"], obj = {ignoreCase: true};
			t.t(utils.coerceType(fn, fn) === fn, "function");
			t.t(utils.coerceType([], list) === list, "array");
			t.t(utils.coerceType(null, obj) === obj, "object");
			t.is(5, utils.coerceType(1, 5));
			t.is(null, utils.coerceType(null, null));
		},
		function updateWithPattern(t){
			var target = utils.updateWithPattern({}, {start: "2", query: "a", options: {deep: true}, other: 1}, {start: 0, query: "", options: null}, true);
			t.is({start: 2, query: "a", options: {deep: true}}, target);
		}
	]);
});
