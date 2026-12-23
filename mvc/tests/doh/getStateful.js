define([
	"doh",
	"dojo/Stateful",
	"dojox/mvc/getStateful"
], function(doh, Stateful, getStateful){
	doh.register("dojox.mvc.tests.doh.getStateful", [
		function ignoresProtoKey(){
			var source = JSON.parse('{"a": 1, "__proto__": {"polluted": "yes"}, "b": {"__proto__": {"nested": "yes"}, "c": 2}}'),
				result = getStateful(source);
			doh.is(Stateful.prototype, Object.getPrototypeOf(result), "prototype of the result is not replaced");
			doh.is(undefined, result.polluted);
			doh.is(1, result.get("a"));
			doh.is(Stateful.prototype, Object.getPrototypeOf(result.get("b")));
			doh.is(undefined, result.get("b").nested);
			doh.is(2, result.get("b").get("c"));
		}
	]);
});
