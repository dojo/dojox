define(["doh/main", "dojo/json", "../query"], function(doh, json, query){
	// Tests for the expressions of dojox/json/query, which are parsed instead of evaluated

	function data(){
		return [
			{name: "Foo bar", n: 3, tags: ["x", "y"], o: {k: "Kay"}},
			{name: "foo", n: 1, tags: [], o: {k: "b"}},
			{name: "a.b (c)", n: 2, tags: ["z"], o: {k: "it's"}}
		];
	}

	function check(expected, text){
		// a query has to give the expected result, and must not change the data
		var args = Array.prototype.slice.call(arguments, 2),
			items = data();
		return {
			name: text,
			runTest: function(t){
				t.is(json.stringify(expected), json.stringify(query(text).apply(null, [items].concat(args))));
				t.is(json.stringify(data()), json.stringify(items));
			}
		};
	}

	function rejected(text){
		return {
			name: "rejected: " + text,
			runTest: function(t){
				t.assertError(Error, {query: query}, "query", [text]);
			}
		};
	}

	doh.register("dojox.json.tests.queryExpressions", [
		// operators
		check([1], "[?n=1][=n]"),
		check([3, 2], "[?n!=1][=n]"),
		check([3], "[?n>1&n!=2][=n]"),
		check([3, 1], "[?n>2|n<2][=n]"),
		check([3, 1], "[?n>2||!(n>1)][=n]"),
		check([7, 3, 5], "[=1+n*2]"),
		check([2, 0, 1], "[=n-1]"),
		check([-3, -1, -2], "[=-n]"),
		check(["many", "one", "many"], "[=n>1?'many':'one']"),
		check([{a: 3, "b c": "Kay"}], "[?n=3][={a:n,'b c':o.k}]"),
		check([[3, 2], [1, 0], [2, 1]], "[=[n,tags.length]]"),
		check([true, false, false], "[=n=3]"),
		check([true, false, false], "[=(name)='Foo bar']"),
		check(5, "$[0].n+$[2].n"),

		// names and strings
		check(["it's"], "[?o.k='it\\'s'][=@['o'][\"k\"]]"),
		check(["it's"], "[?o['k']='it\\u0027s'][=o.k]"),
		check(["Kay"], "[0].o.*"),
		check([3, "Foo bar"], "[0]['n','name']"),

		// wildcards
		check(["Foo bar"], "[?name='F*'][=name]"),
		check(["foo"], "[?name='?oo'][=name]"),
		check(["Foo bar", "foo"], "[?name~'foo*'][=name]"),
		check(["foo"], "[?'FOO'~name][=name]"),
		check(["a.b (c)"], "[?name='a.b (*)'][=name]"),
		check([], "[?name='a?b*c'&n=1]"),
		check(["foo", "a.b (c)"], "[?!name='F*'][=name]"),

		// filters without brackets, sorting, slices and parameters
		check([data()[1]], "?name='foo'&n<$1", 2),
		check([1, 2, 3], "[/n][=n]"),
		check([3, 2, 1], "[\\n][=n]"),
		check(["Foo bar", "a.b (c)", "foo"], "[/name,\\n][=name]"),
		check([2], "[-1:][=n]"),
		check([3, 2], "[0:3:2][=n]"),
		check([], "[0:3:0]"),
		check(["foo"], "[?n=$1&name=$2][=name]", 1, "foo"),

		// recursive
		check(["Kay", "b", "it's"], "..k"),
		check([{k: "Kay"}], "..[?k='Kay']"),

		// methods
		check(["Foo", "foo", "a.b"], "[=name.substring(0,3)]"),
		check([3, 2, 2], "[=Math.max(n,2)]"),
		{
			name: "methods of the data",
			runTest: function(t){
				function Item(n){ this.n = n; }
				Item.prototype.plus = function(m){ return this.n + m; };
				t.is([5, 6], query("[=plus(4)]", [new Item(1), new Item(2)]));
			}
		},

		{
			name: "query with a falsy parameter",
			runTest: function(t){
				t.is([{n: 0}], query("[?n=$1]", [{n: 0}, {n: 1}], 0));
			}
		},
		{
			name: "own properties can have any name",
			runTest: function(t){
				t.is(["x"], query("[=constructor]", [{constructor: "x"}]));
				t.is([3], query("[=@['constructor']]", [json.parse('{"constructor":3}')]));
			}
		},
		{
			name: "inherited constructor and __proto__ are not available",
			runTest: function(t){
				t.assertError(Error, {query: query}, "query", ["[=constructor]", [{}]]);
				t.assertError(Error, {query: query}, "query", ["[=__proto__]", [{}]]);
				t.assertError(Error, {query: query}, "query", ["[=''['constr'.concat('uctor')]]", [{}]]);
				t.assertError(Error, {query: query}, "query", ["['constructor','n']", {}]);
				t.is([], query("$..constructor", [{}]));
			}
		},
		{
			name: "properties and methods of functions are not available",
			runTest: function(t){
				t.assertError(Error, {query: query}, "query", ["[=f.length]", [{f: function(){}}]]);
				t.assertError(Error, {query: query}, "query", ["[=f.toString()]", [{f: function(){}}]]);
			}
		},

		// not expressions
		rejected("[?n+=2]"),
		rejected("[?n++]"),
		rejected("[?new Danger]"),
		rejected("[?n;n]"),
		rejected("[?n})"),
		rejected("[?n"),
		rejected("[?(n]"),
		rejected("[?'n]"),
		rejected("[?n]//"),
		rejected("[?function(){}]"),
		rejected("[?n~name]"),
		rejected("?n<20[0:10]"),
		rejected("[={__proto__:n}]"),

		// calls that change the data or could run code
		rejected("[?push(5)]"),
		rejected("[?tags.sort()]"),
		rejected("[?tags.splice(0,1)]"),
		rejected("[?constructor('n')]"),
		rejected("[?name.substring.call(name)]"),
		rejected("[?name['substring'](1)]"),
		rejected("[?(name.substring)(1)]")
	]);
});
