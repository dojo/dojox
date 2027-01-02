define(["dojo/_base/kernel", "dojo/_base/lang", "dojox", "dojo/_base/array"], function(dojo, lang, dojox){

	lang.getObject("json", true, dojox);

	var hasOwn = Object.prototype.hasOwnProperty;

	// Methods that an expression can't call: they modify the data, or lead to running a string as code.
	var unsafeCalls = /^(push|pop|shift|unshift|splice|sort|reverse|fill|copyWithin|call|apply|bind|constructor|eval|Function|execScript|setTimeout|setInterval|__\w+__)$/;

	// Binary operators and their precedence. "=" is the same as "==".
	var precedence = {
		"||": 1, "&&": 2, "|": 3, "^": 4, "&": 5,
		"=": 6, "==": 6, "!=": 6, "===": 6, "!==": 6,
		"<": 7, ">": 7, "<=": 7, ">=": 7,
		"<<": 8, ">>": 8, ">>>": 8,
		"+": 9, "-": 9, "*": 10, "/": 10, "%": 10
	};

	var operators = {
		"|": function(a, b){ return a | b; },
		"^": function(a, b){ return a ^ b; },
		"&": function(a, b){ return a & b; },
		"=": function(a, b){ return a == b; },
		"==": function(a, b){ return a == b; },
		"!=": function(a, b){ return a !== b; },	// has always been strict
		"===": function(a, b){ return a === b; },
		"!==": function(a, b){ return a !== b; },
		"<": function(a, b){ return a < b; },
		">": function(a, b){ return a > b; },
		"<=": function(a, b){ return a <= b; },
		">=": function(a, b){ return a >= b; },
		"<<": function(a, b){ return a << b; },
		">>": function(a, b){ return a >> b; },
		">>>": function(a, b){ return a >>> b; },
		"+": function(a, b){ return a + b; },
		"-": function(a, b){ return a - b; },
		"*": function(a, b){ return a * b; },
		"/": function(a, b){ return a / b; },
		"%": function(a, b){ return a % b; }
	};

	var literals = {"true": true, "false": false, "null": null, "Math": Math};

	function isSafe(obj, name){
		// summary:
		//		Functions, and the "constructor" and "__proto__" that everything inherits, lead to the
		//		Function constructor, so queries can't use them. Data can have properties with these names.
		return typeof obj != "function" &&
			(!/^(constructor|__\w+__)$/.test(name) || obj == null || hasOwn.call(obj, name));
	}

	function getMember(obj, name){
		if(typeof name != "number"){
			name = String(name);	// convert it only once, so that the checked name is the one that is used
		}
		if(!isSafe(obj, name)){
			throw new Error("Unsafe property access");
		}
		return obj[name];
	}

	function callMember(obj, name, args){
		// summary:
		//		Calls a method for an expression. The parser has already checked the name.
		if(typeof obj == "function"){
			throw new Error("Unsafe function call");
		}
		if(typeof obj[name] != "function"){
			throw new TypeError(name + " is not a function");
		}
		return obj[name].apply(obj, args);
	}

	var escapes = {b: "\b", f: "\f", n: "\n", r: "\r", t: "\t", v: "\x0B", "0": "\x00"};

	function unquote(/*String*/ literal){
		// summary:
		//		Returns the value of a quoted JavaScript string.
		return literal.slice(1, -1).replace(/\\(?:u([0-9a-fA-F]{4})|x([0-9a-fA-F]{2})|(\r\n|[\s\S]))/g, function(t, u, x, c){
			return c ? (hasOwn.call(escapes, c) ? escapes[c] : /[\r\n\u2028\u2029]/.test(c) ? "" : c) :
				String.fromCharCode(parseInt(u || x, 16));
		});
	}

	function wildcard(/*String*/ pattern, /*Boolean*/ ignoreCase){
		// summary:
		//		Returns the regular expression for a string with the wildcards * and ?
		return new RegExp("^" + pattern.replace(/[\\^$.+|()\[\]{}\/]/g, "\\$&").replace(/[*?]/g, "[\\w\\W]$&") + "$", ignoreCase ? "i" : "");
	}

	function tokenize(/*String*/ query){
		// summary:
		//		Splits a query into tokens: {type, text, value}, where type is "string", "number", "name" or "op".
		var tokens = [],
			finder = /\s+|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|((?:\d+\.?\d*|\.\d+)(?:[eE][+\-]?\d+)?(?![\w$]))|([a-zA-Z_$\u0080-\uFFFF][\w$\u0080-\uFFFF]*)|([!=]==|>>>|<<|>>|[!=<>]=|&&|\|\||\.\.|[\[\](){}@.,:?\/\\=~+\-*%&|\^<>!])/g,
			position = 0,
			match;
		while(position < query.length){
			finder.lastIndex = position;
			match = finder.exec(query);
			if(!match || match.index != position){
				throw new SyntaxError("Unexpected character in JSONQuery at " + position + ": " + query);
			}
			position += match[0].length;
			if(match[1]){
				tokens.push({type: "string", text: match[1], value: unquote(match[1])});
			}else if(match[2]){
				tokens.push({type: "number", text: match[2], value: Number(match[2])});
			}else if(match[3]){
				tokens.push({type: "name", text: match[3]});
			}else if(match[4]){
				tokens.push({type: "op", text: match[4]});
			}
		}
		return tokens;
	}

	function compile(/*String*/ query){
		// summary:
		//		Parses a JSONQuery, and returns a function that applies it to an object.
		// description:
		//		Every parse function below returns a function(scope, current) that gives the value of the
		//		part it has read. scope holds the arguments of the query: scope[0] is the root object ($)
		//		and scope[1] to scope[9] are $1 to $9. current is the current object (@).
		var tokens = tokenize(query),
			index = 0;

		function fail(){
			throw new SyntaxError("Unexpected " + (tokens[index] ? tokens[index].text : "end") + " in JSONQuery: " + query);
		}
		function peek(text, offset){
			var token = tokens[index + (offset || 0)];
			return !!token && token.type == "op" && token.text == text;
		}
		function accept(text){
			return peek(text) && !!++index;
		}
		function expect(text){
			if(!accept(text)){
				fail();
			}
		}
		function constant(value){
			return function(){ return value; };
		}
		function root(scope){
			return scope[0];
		}
		function item(scope, current){
			return current;
		}

		function list(end){
			// comma separated expressions, up to and including the end token
			var values = [];
			if(!accept(end)){
				do{
					values.push(expression());
				}while(accept(","));
				expect(end);
			}
			return function(scope, current){
				var results = [];
				for(var i = 0; i < values.length; i++){
					results.push(values[i](scope, current));
				}
				return results;
			};
		}

		function member(target, name){
			// .name or .name(arguments)
			var args;
			if(accept("(")){
				if(unsafeCalls.test(name)){
					throw new Error("Unsafe function call");
				}
				args = list(")");
				return function(scope, current){
					var obj = target(scope, current);
					return callMember(obj, name, args(scope, current));
				};
			}
			return function(scope, current){
				return getMember(target(scope, current), name);
			};
		}

		function find(target, name){
			return function(scope, current){
				return dojox.json._find(target(scope, current), name && name(scope, current));
			};
		}

		function each(target, method, callback){
			// calls a filter or map function with callback evaluated for each item
			return function(scope, current){
				return method(target(scope, current), function(value){
					return callback(scope, value);
				});
			};
		}

		function filter(target, distinct){
			return each(target, distinct ? dojox.json._distinctFilter : function(array, callback){
				return dojo.filter(array, callback);
			}, expression());
		}

		function sort(target){
			// [/expr,\expr]
			var keys = [], ascending;
			while((ascending = accept("/")) || accept("\\")){
				keys.push({value: expression(true), direction: ascending ? 1 : -1});
				accept(",");
			}
			expect("]");
			return function(scope, current){
				return target(scope, current).concat().sort(function(a, b){
					for(var i = 0; i < keys.length; i++){
						var av = keys[i].value(scope, a), bv = keys[i].value(scope, b);
						if(av > bv || bv == null){ return keys[i].direction; }
						if(bv > av || av == null){ return -keys[i].direction; }
					}
					return 0;
				});
			};
		}

		function slice(target){
			// [start:end:step], returns undefined if that is not what comes next
			var start = index, parts = [0, 0, 1], i = 0, negative;
			for(;;){
				negative = accept("-");
				if(tokens[index] && tokens[index].type == "number" && /^\d+$/.test(tokens[index].text)){
					parts[i] = tokens[index++].value * (negative ? -1 : 1);
				}else if(negative){
					break;
				}
				if(i && accept("]")){
					return function(scope, current){
						return dojox.json._slice(target(scope, current), parts[0], parts[1], parts[2]);
					};
				}
				if(++i > 2 || !accept(":")){
					break;
				}
			}
			index = start;
		}

		function bracket(target){
			// what comes after a [
			var result, names, single;
			if(peek("/") || peek("\\")){
				return sort(target);
			}
			if((result = slice(target))){
				return result;
			}
			if(accept("?")){
				result = filter(target);
			}else if(peek("^") && peek("?", 1)){
				index += 2;
				result = filter(target, true);
			}else if(accept("=")){
				result = each(target, function(array, callback){
					return dojo.map(array, callback);
				}, expression());
			}else if(accept("*")){
				result = find(target);
			}else{
				single = expression();
				if(peek(",")){
					// [name,name]
					accept(",");
					names = list("]");
					return find(target, function(scope, current){
						return [single(scope, current)].concat(names(scope, current));
					});
				}
				result = function(scope, current){
					var obj = target(scope, current);
					return getMember(obj, single(scope, current));
				};
			}
			expect("]");
			return result;
		}

		function path(target, inner){
			// the operators that can follow a value
			for(;;){
				if((peek(".") || peek("..")) && peek("[", 1) && (peek("?", 2) || peek("=", 2) || peek("^", 2))){
					// a filter or map of all the objects and subobjects
					index += 2;
					target = bracket(find(target, constant(true)));
				}else if(accept(".")){
					if(accept("*")){
						target = find(target);
					}else if(tokens[index] && tokens[index].type == "name"){
						target = member(target, tokens[index++].text);
					}else{
						fail();
					}
				}else if(accept("..")){
					if(tokens[index] && tokens[index].type == "name"){
						target = find(target, constant(tokens[index++].text));
					}else{
						fail();
					}
				}else if(accept("[")){
					target = bracket(target);
				}else if(!inner && accept("?")){
					// ?expr takes the rest of the query
					target = filter(target);
				}else{
					return target;
				}
			}
		}

		function object(){
			// {name: expression}
			var names = [], values = [], token;
			if(!accept("}")){
				do{
					token = tokens[index++];
					if(!token || token.type == "op"){
						index--;
						fail();
					}
					names.push(token.type == "name" ? token.text : String(token.value));
					if(names[names.length - 1] == "__proto__"){
						throw new Error("Unsafe property access");
					}
					expect(":");
					values.push(expression());
				}while(accept(","));
				expect("}");
			}
			return function(scope, current){
				var result = {};
				for(var i = 0; i < names.length; i++){
					result[names[i]] = values[i](scope, current);
				}
				return result;
			};
		}

		function primary(){
			var token = tokens[index++], result;
			if(!token){
				index--;
				fail();
			}
			if(token.type == "string" || token.type == "number"){
				if(token.type == "number" && peek("[")){
					fail();	// ?n<20[0:10], a filter without brackets can't be followed by another operator
				}
				return constant(token.value);
			}
			if(token.type == "name"){
				if(token.text == "$"){
					return root;
				}
				if(/^\$[1-9]$/.test(token.text)){
					return function(scope){
						return scope[token.text.charAt(1)];
					};
				}
				if(hasOwn.call(literals, token.text)){
					return constant(literals[token.text]);
				}
				// other names are properties of the current object
				return member(item, token.text);
			}
			switch(token.text){
				case "@":
					return item;
				case "(":
					result = expression();
					expect(")");
					return result;
				case "[":
					return list("]");
				case "{":
					return object();
			}
			index--;
			fail();
		}

		var depth = 0;	// how many brackets, parentheses and filters the parser is in

		function unary(){
			var value;
			if(accept("!")){
				value = unary();
				return function(scope, current){ return !value(scope, current); };
			}
			if(accept("-")){
				value = unary();
				return function(scope, current){ return -value(scope, current); };
			}
			if(accept("+")){
				value = unary();
				return function(scope, current){ return +value(scope, current); };
			}
			if(accept("~")){
				value = unary();
				return function(scope, current){ return ~value(scope, current); };
			}
			return comparison();
		}

		function propertyEnd(start){
			// Returns the index after a plain property of the current object, such as name, @.name or
			// name['name'], if there is one at start. Only these are compared with wildcards.
			var i = start - index, token = tokens[start];
			if(!token || (token.type == "name" ? /^\$[1-9]?$/.test(token.text) || hasOwn.call(literals, token.text) : !peek("@", i))){
				return -1;
			}
			for(i++; ; ){
				token = tokens[index + i + 1];
				if(peek(".", i) && token && token.type == "name"){
					i += 2;
				}else if(peek("[", i) && token && token.type == "string" && peek("]", i + 2)){
					i += 3;
				}else{
					return peek("(", i) || peek("[", i) || peek(".", i) || peek("..", i) ? -1 : index + i;
				}
			}
		}

		function comparison(){
			// a property compared to a string with wildcards or with ~, in either order, or a single value
			var reversed = tokens[index] && tokens[index].type == "string",
				start = reversed ? index + 2 : index,
				end = propertyEnd(start),
				operator = tokens[reversed ? index + 1 : end],
				text = tokens[reversed ? index : end + 1],
				property, pattern;
			if(end >= 0 && operator && operator.type == "op" && /^(==?|~)$/.test(operator.text) &&
					text && text.type == "string" && (operator.text == "~" || /[*?]/.test(text.value))){
				index = start;
				property = path(primary(), true);
				index = reversed ? end : end + 2;
				pattern = wildcard(text.value, operator.text == "~");
				return function(scope, current){
					return pattern.test(property(scope, current));
				};
			}
			return path(primary(), depth > 1);
		}

		function binary(operator, left, right){
			if(operator == "||"){
				return function(scope, current){ return left(scope, current) || right(scope, current); };
			}
			if(operator == "&&"){
				return function(scope, current){ return left(scope, current) && right(scope, current); };
			}
			operator = operators[operator];
			return function(scope, current){ return operator(left(scope, current), right(scope, current)); };
		}

		function operation(minimum, inSort){
			var left = unary(), token, level;
			while((token = tokens[index]) && token.type == "op" && hasOwn.call(precedence, token.text) &&
					(level = precedence[token.text]) >= minimum && !(inSort && token.text == "/")){
				index++;
				left = binary(token.text, left, operation(level + 1, inSort));
			}
			return left;
		}

		function expression(inSort){
			// in a sort, a / starts the next sort expression
			depth++;
			var test = operation(1, inSort), yes, no;
			if(depth > 1 && accept("?")){
				yes = expression();
				expect(":");
				no = expression(inSort);
				depth--;
				return function(scope, current){
					return (test(scope, current) ? yes : no)(scope, current);
				};
			}
			depth--;
			return test;
		}

		// a query that doesn't start with $, @ or a name is applied to the root object
		var evaluate, first = tokens[0];
		if(!first || (first.type == "op" && /^(\[|\?|\.\.?)$/.test(first.text))){
			tokens.unshift({type: "name", text: "$"});
		}
		evaluate = expression();
		if(index < tokens.length){
			fail();
		}
		return function(/*Object*/ obj){
			return evaluate(arguments, obj);
		};
	}

	dojox.json._slice = function(obj,start,end,step){
		// handles slice operations: [3:6:2]
		var len=obj.length,results = [];
		end = end || len;
		start = (start < 0) ? Math.max(0,start+len) : Math.min(len,start);
		end = (end < 0) ? Math.max(0,end+len) : Math.min(len,end);
		if(step > 0){	// any other step would never reach the end
			for(var i=start; i<end; i+=step){
				results.push(obj[i]);
			}
		}
		return results;
	};
	dojox.json._find = function e(obj,name){
		// handles ..name, .*, [*], [val1,val2], [val]
		// name can be a property to search for, undefined for full recursive, or an array for picking by index
		var results = [];
		function walk(obj){
			if(name){
				if(name===true && !(obj instanceof Array)){
					//recursive object search
					results.push(obj);
				}else if(isSafe(obj, name) && obj[name]){
					// found the name, add to our results
					results.push(obj[name]);
				}
			}
			for(var i in obj){
				var val = obj[i];
				if(!name){
					// if we don't have a name we are just getting all the properties values (.* or [*])
					results.push(val);
				}else if(val && typeof val == 'object'){

					walk(val);
				}
			}
		}
		if(name instanceof Array){
			// this is called when multiple items are in the brackets: [3,4,5]
			if(name.length==1){
				return getMember(obj, name[0]);
			}
			for(var i = 0; i < name.length; i++){
				results.push(getMember(obj, name[i]));
			}
		}else{
			// otherwise we expanding
			walk(obj);
		}
		return results;
	};

	dojox.json._distinctFilter = function(array, callback){
		// does the filter with removal of duplicates in O(n)
		var outArr = [];
		var primitives = {};
		for(var i=0,l=array.length; i<l; ++i){
			var value = array[i];
			if(callback(value, i, array)){
				if((typeof value == 'object') && value){
					// with objects we prevent duplicates with a marker property
					if(!value.__included){
						value.__included = true;
						outArr.push(value);
					}
				}else if(!primitives[value + typeof value]){
					// with primitives we prevent duplicates by putting it in a map
					primitives[value + typeof value] = true;
					outArr.push(value);
				}
			}
		}
		for(i=0,l=outArr.length; i<l; ++i){
			// cleanup the marker properties
			if(outArr[i]){
				delete outArr[i].__included;
			}
		}
		return outArr;
	};
	return dojox.json.query = function(/*String*/query,/*Object?*/obj){
		// summary:
		//		Performs a JSONQuery on the provided object and returns the results.
		//		If no object is provided (just a query), it returns a "compiled" function that evaluates objects
		//		according to the provided query.
		// query:
		//		Query string
		// obj:
		//		Target of the JSONQuery
		// description:
		//		JSONQuery provides a comprehensive set of data querying tools including filtering,
		//		recursive search, sorting, mapping, range selection, and powerful expressions with
		//		wildcard string comparisons and various operators. JSONQuery generally supersets
		//		JSONPath and provides syntax that matches and behaves like JavaScript where
		//		possible.
		//
		//		JSONQuery evaluations begin with the provided object, which can referenced with
		//		$. From
		//		the starting object, various operators can be successively applied, each operating
		//		on the result of the last operation.
		//
		//		Supported Operators
		//		--------------------
		//
		//		- .property - This will return the provided property of the object, behaving exactly
		//		like JavaScript.
		//		- [expression] - This returns the property name/index defined by the evaluation of
		//		the provided expression, behaving exactly like JavaScript.
		//		- [?expression] - This will perform a filter operation on an array, returning all the
		//		items in an array that match the provided expression. This operator does not
		//		need to be in brackets, you can simply use ?expression, but since it does not
		//		have any containment, no operators can be used afterwards when used
		//		without brackets.
		//		- [^?expression] - This will perform a distinct filter operation on an array. This behaves
		//		as [?expression] except that it will remove any duplicate values/objects from the
		//		result set.
		//		- [/expression], [\expression], [/expression, /expression] - This performs a sort
		//		operation on an array, with sort based on the provide expression. Multiple comma delimited sort
		//		expressions can be provided for multiple sort orders (first being highest priority). /
		//		indicates ascending order and \ indicates descending order
		//		- [=expression] - This performs a map operation on an array, creating a new array
		//		with each item being the evaluation of the expression for each item in the source array.
		//		- [start:end:step] - This performs an array slice/range operation, returning the elements
		//		from the optional start index to the optional end index, stepping by the optional step number.
		//		- [expr,expr] - This a union operator, returning an array of all the property/index values from
		//		the evaluation of the comma delimited expressions.
		//		- .* or [*] - This returns the values of all the properties of the current object.
		//		- $ - This is the root object, If a JSONQuery expression does not being with a $,
		//		it will be auto-inserted at the beginning.
		//		- @ - This is the current object in filter, sort, and map expressions. This is generally
		//		not necessary, names are auto-converted to property references of the current object
		//		in expressions.
		//		- ..property - Performs a recursive search for the given property name, returning
		//		an array of all values with such a property name in the current object and any subobjects
		//		- expr = expr - Performs a comparison (like JS's ==). When comparing to
		//		a string, the comparison string may contain wildcards * (matches any number of
		//		characters) and ? (matches any single character).
		//		- expr ~ expr - Performs a string comparison with case insensitivity.
		//		- ..[?expression] - This will perform a deep search filter operation on all the objects and
		//		subobjects of the current data. Rather than only searching an array, this will search
		//		property values, arrays, and their children.
		//		- $1,$2,$3, etc. - These are references to extra parameters passed to the query
		//		function or the evaluator function.
		//		- +, -, /, *, &, |, %, (, ), <, >, <=, >=, != - These operators behave just as they do
		//		in JavaScript.
		//
		//		The query is parsed and interpreted, it is never evaluated as JavaScript, so this also
		//		works on pages that don't allow eval(). An expression can call the methods of the
		//		objects that are queried and of Math, but not methods that modify an array or that run
		//		code, and it can't use the properties of a function or an inherited "constructor" or
		//		"__proto__".
		//
		// 	|	dojox.json.query(queryString,object)
		//		and
		// 	|	dojox.json.query(queryString)(object)
		//		always return identical results. The first one immediately evaluates, the second one returns a
		//		function that then evaluates the object.
		//
		// example:
		// 	|	dojox.json.query("foo",{foo:"bar"})
		//		This will return "bar".
		//
		// example:
		//	|	evaluator = dojox.json.query("?foo='bar'&rating>3");
		//		This creates a function that finds all the objects in an array with a property
		//		foo that is equals to "bar" and with a rating property with a value greater
		//		than 3.
		//	|	evaluator([{foo:"bar",rating:4},{foo:"baz",rating:2}])
		//		This returns:
		// 	|	{foo:"bar",rating:4}
		//
		// example:
		// 	|	evaluator = dojox.json.query("$[?price<15.00][\rating][0:10]");
		// 	 	This finds objects in array with a price less than 15.00 and sorts then
		//		by rating, highest rated first, and returns the first ten items in from this
		//		filtered and sorted list.
		var executor = compile(query);
		return obj ? executor.apply(this, Array.prototype.slice.call(arguments, 1)) : executor;
	};

});