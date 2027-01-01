define(["doh/main", "dojo/_base/kernel", "dojo/json", "../expression"], function(doh, kernel, json, expression){

	function values(){
		return [
			{a: 3, b: 2, s: "it's", list: [1, 2, 3], o: {k: {x: 7}, f: function(n){ return this.k.x + n; }}, nothing: null},
			{a: 0, b: -1.5, s: "", list: [], o: {k: {x: "y"}, f: function(){ return arguments.length; }}, nothing: undefined}
		];
	}

	function outcome(func, item){
		try{
			var value = func(item.a, item.b, item.s, item.list, item.o, item.nothing);
			return typeof value + ":" + (typeof value == "number" ? String(value) : json.stringify(value));
		}catch(e){
			return e.name;
		}
	}

	// Can this page compile text? If not, only the expected values are tested.
	var compiles = true;
	try{
		new Function("return 1");
	}catch(e){
		compiles = false;
	}

	function same(/*String*/ text, /*anything*/ expected){
		// the expression has to give the expected result for the first item, and the same as JavaScript for both
		return {
			name: text,
			runTest: function(t){
				var names = ["a", "b", "s", "list", "o", "nothing"],
					actual = expression.toFunction(names, text),
					items = values();
				t.is(json.stringify(expected), json.stringify(actual(items[0].a, items[0].b, items[0].s, items[0].list, items[0].o, items[0].nothing)));
				if(compiles){
					var compiled = new Function(names, "return (" + text + ");");
					for(var i = 0; i < items.length; i++){
						t.is(outcome(compiled, items[i]), outcome(actual, items[i]));
					}
				}
			}
		};
	}

	function rejected(/*String*/ text, /*Function?*/ error){
		return {
			name: "rejected: " + text,
			runTest: function(t){
				t.assertError(error || SyntaxError, {run: function(){
					expression.evaluate(text, values()[0]);
				}}, "run", []);
			}
		};
	}

	doh.register("dojox.lang.tests.expression", [
		// literals
		same("1.5e2 + .5 + 0x1F", 181.5),
		same("'a\\'b' + \"\\u0041\\x42\\n\"", "a'bAB\n"),
		same("[a, [b], {c: a, 'd e': b, 5: s, if: 1}]", [3, [2], {"5": "it's", c: 3, "d e": 2, "if": 1}]),
		same("[true, false, null, {}, []]", [true, false, null, {}, []]),

		// operators
		same("a + b * 2 - 1", 6),
		same("(a + b) * 2 % 4", 2),
		same("10 - a - b", 5),
		same("a * b / a * b", 4),
		same("-a + +b - -1", 0),
		same("a - -b", 5),
		same("!a || ~b", -3),
		same("a > b && b < a", true),
		same("a <= 3 === (b >= 2)", true),
		same("a == '3' && a !== '3' && a != 4", true),
		same("a | 4 & 6 ^ 1", 7),
		same("a << 2 >> 1 >>> 1", 3),
		same("a > 1 ? b > 5 ? 'x' : 'y' : 'z'", "y"),
		same("a ? [b] : {c: 1}", [2]),
		same("nothing && nothing.x", null),
		same("a || nothing.x", 3),
		same("typeof a + typeof notDefinedAnywhere + typeof s.length", "numberundefinednumber"),
		same("'k' in o && !('z' in o)", true),
		same("list instanceof Array", true),
		same("void 0 === undefined", true),

		// properties, calls and functions
		same("o.k.x + o['k']['x'] + list[a - 1]", 17),
		same("o.f(1)", 8),
		same("o['f'](a, b)", 10),
		same("s.toUpperCase().charAt(0) + list.join('-')", "I1-2-3"),
		same("Math.max(a, b, 9)", 9),
		same("parseInt('12px', 10)", 12),
		same("new Date(0).getTime() + new Array(a).length", 3),
		{
			name: "new without arguments",
			runTest: function(t){
				t.t(expression.toFunction([], "new Date")() instanceof Date);
			}
		},
		same("(function(x, y){ return x * y + a; })(4, 5)", 23),
		same("(function(x){ return (function(a){ return a + x; })(10); })(a)", 13),
		same("list.concat([4]).reverse()", [4, 3, 2, 1]),
		same("(function(){ return arguments.length; })(1, 2)", 2),
		{
			name: "this",
			runTest: function(t){
				t.is(5, expression.toFunction(["x"], "this.n + x").call({n: 2}, 3));
			}
		},

		// evaluate(): the variables are the properties of an object
		{
			name: "evaluate",
			runTest: function(t){
				function Item(){ this.n = 4; }
				Item.prototype.twice = function(){ return this.n * 2; };
				var item = new Item();
				t.is(8, expression.evaluate("twice()", item));
				t.is(12, expression.evaluate("this.n + twice()", item));
				t.is(4, expression.evaluate("Math.min(n, 9)", item));
			}
		},

		// evaluateWith(): no global variables
		{
			name: "evaluateWith",
			runTest: function(t){
				t.is(3, expression.evaluateWith("x + 1", {x: 2}));
				t.assertError(ReferenceError, expression, "evaluateWith", ["Math", {x: 2}]);
				t.assertError(ReferenceError, expression, "evaluateWith", ["toString", {x: 2}]);
				t.is("undefined", expression.evaluateWith("typeof (function(){ return this; })()", {}));
			}
		},

		// not expressions
		rejected(""),
		rejected("a b"),
		rejected("a = 1"),
		rejected("a += 1"),
		rejected("a >>= 1"),
		rejected("a++"),
		rejected("--a"),
		rejected("a; b"),
		rejected("a, b"),
		rejected("(a"),
		rejected("a)"),
		rejected("[a"),
		rejected("'a"),
		rejected("a."),
		rejected("delete o.k"),
		rejected("function(){ a; }"),
		rejected("function(){ return a; b; }"),
		rejected("/x/.test(s)"),
		rejected("a // b"),
		rejected("a /* b */"),
		rejected("010"),
		rejected("3a"),
		rejected("{__proto__: o}"),
		rejected("notDefinedAnywhere", ReferenceError),
		rejected("a()", TypeError),

		// no way to run a string
		rejected("eval('1')", Error),
		rejected("Function('1')", Error),
		rejected("new Function('1')", Error),
		rejected("this.twice.constructor", Error),
		rejected("s.constructor.constructor('1')()", Error),
		rejected("o.f['constr' + 'uctor']('1')", Error),
		rejected("o.f[['constructor']]('1')", Error),
		rejected("o.__proto__", Error),
		{
			name: "own properties can have any name",
			runTest: function(t){
				t.is("x", expression.evaluate("o.constructor", {o: {constructor: "x"}}));
			}
		}
	]);
});
