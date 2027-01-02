define(["dojo/_base/kernel"], function(kernel){
	// module:
	//		dojox/lang/expression

	var hasOwn = Object.prototype.hasOwnProperty;

	// Binary operators and their precedence. && and || are handled by binary(), because they
	// don't always evaluate the right side.
	var precedence = {
		"||": 1, "&&": 2, "|": 3, "^": 4, "&": 5,
		"==": 6, "!=": 6, "===": 6, "!==": 6,
		"<": 7, ">": 7, "<=": 7, ">=": 7, "in": 7, "instanceof": 7,
		"<<": 8, ">>": 8, ">>>": 8,
		"+": 9, "-": 9, "*": 10, "/": 10, "%": 10
	};

	var operators = {
		"|": function(a, b){ return a | b; },
		"^": function(a, b){ return a ^ b; },
		"&": function(a, b){ return a & b; },
		"==": function(a, b){ return a == b; },
		"!=": function(a, b){ return a != b; },
		"===": function(a, b){ return a === b; },
		"!==": function(a, b){ return a !== b; },
		"<": function(a, b){ return a < b; },
		">": function(a, b){ return a > b; },
		"<=": function(a, b){ return a <= b; },
		">=": function(a, b){ return a >= b; },
		"in": function(a, b){ return a in b; },
		"instanceof": function(a, b){ return a instanceof b; },
		"<<": function(a, b){ return a << b; },
		">>": function(a, b){ return a >> b; },
		">>>": function(a, b){ return a >>> b; },
		"+": function(a, b){ return a + b; },
		"-": function(a, b){ return a - b; },
		"*": function(a, b){ return a * b; },
		"/": function(a, b){ return a / b; },
		"%": function(a, b){ return a % b; }
	};

	var unaryOperators = {
		"!": function(a){ return !a; },
		"-": function(a){ return -a; },
		"+": function(a){ return +a; },
		"~": function(a){ return ~a; },
		"void": function(){}
	};

	var literals = {"true": true, "false": false, "null": null};

	// Words that can't be the name of a variable. Most of them are statements, or operators that change something.
	var reserved = /^(?:break|case|catch|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally|for|function|if|import|in|instanceof|new|return|super|switch|throw|try|typeof|var|void|while|with)$/;

	var escapes = {b: "\b", f: "\f", n: "\n", r: "\r", t: "\t", v: "\x0B", "0": "\x00"};

	function unquote(/*String*/ literal){
		// summary:
		//		Returns the value of a quoted JavaScript string.
		return literal.slice(1, -1).replace(/\\(?:u([0-9a-fA-F]{4})|x([0-9a-fA-F]{2})|(\r\n|[\s\S]))/g, function(t, u, x, c){
			return c ? (hasOwn.call(escapes, c) ? escapes[c] : /[\r\n\u2028\u2029]/.test(c) ? "" : c) :
				String.fromCharCode(parseInt(u || x, 16));
		});
	}

	function tokenize(/*String*/ text){
		// summary:
		//		Splits an expression into tokens: {type, text, value}, where type is "string", "number", "name" or "op".
		var tokens = [],
			finder = /\s+|("(?:\\[\s\S]|[^"\\\r\n])*"|'(?:\\[\s\S]|[^'\\\r\n])*')|((?:0[xX][\da-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+\-]?\d+)?)(?![\w$]))|([a-zA-Z_$\u00aa-\uFFFF][\w$\u00aa-\uFFFF]*)|([!=]==|>>>(?!=)|(?:<<|>>)(?![>=])|[!=<>]=|&&|\|\||(?:\+(?!\+)|-(?!-)|[*\/%&|\^])(?!=)|[\[\](){}.,:;?~<>!])/g,
			position = 0,
			match;
		while(position < text.length){
			finder.lastIndex = position;
			match = finder.exec(text);
			if(!match || match.index != position || (match[2] && /^0\d/.test(match[2])) || /^\/[\/*]/.test(text.substr(position, 2))){
				throw new SyntaxError("Unexpected character at " + position + " in expression: " + text);
			}
			position += match[0].length;
			if(match[1]){
				tokens.push({type: "string", text: match[1], value: unquote(match[1])});
			}else if(match[2]){
				tokens.push({type: "number", text: match[2], value: Number(match[2])});
			}else if(match[3]){
				tokens.push({type: /^(?:in|instanceof)$/.test(match[3]) ? "op" : "name", text: match[3]});
			}else if(match[4]){
				tokens.push({type: "op", text: match[4]});
			}
		}
		return tokens;
	}

	function check(value){
		// summary:
		//		An expression never gets hold of something that runs a string as code.
		if(typeof value == "function" && (value === kernel.global.eval || value === Function || value === kernel.global.Function)){
			throw new Error("Expressions can't use eval() or Function");
		}
		return value;
	}

	function getMember(obj, name){
		if(typeof name != "number" && typeof name != "symbol"){
			name = String(name);	// convert it only once, so that the checked name is the one that is used
		}
		// The constructor of every function is Function, and that of generators and async functions is similar.
		// Data can have properties with these names.
		if(/^(?:constructor|__\w+__)$/.test(typeof name == "string" ? name : "") && obj != null &&
				(typeof obj == "function" || !hasOwn.call(obj, name))){
			throw new Error("Expressions can't use the inherited property " + name);
		}
		return check(obj[name]);
	}

	function parse(/*String*/ text){
		// summary:
		//		Parses an expression. Every function below that reads a part of it returns a function(scope),
		//		which gives the value of that part. scope has the variables:
		//		has(name), get(name), owner(name) for the object that a method without one is called on, self for
		//		"this", and globals, which is true if the expression can use global variables.
		var tokens = tokenize(text),
			index = 0;

		function fail(){
			throw new SyntaxError("Unexpected " + (tokens[index] ? tokens[index].text : "end") + " in expression: " + text);
		}
		function peek(type, text){
			var token = tokens[index];
			return !!token && token.type == type && token.text == text;
		}
		function accept(text){
			return peek("op", text) && !!++index;
		}
		function expect(text){
			if(!accept(text)){
				fail();
			}
		}
		function acceptWord(word){
			return peek("name", word) && !!++index;
		}
		function word(){
			// the name of a property
			var token = tokens[index];
			if(!token || (token.type != "name" && !/^(?:in|instanceof)$/.test(token.text))){
				fail();
			}
			index++;
			return token.text;
		}
		function variable(){
			var token = tokens[index];
			if(!token || token.type != "name" || reserved.test(token.text) || hasOwn.call(literals, token.text) || token.text == "this"){
				fail();
			}
			index++;
			return token.text;
		}

		function list(/*String*/ end){
			// comma separated expressions, up to and including the end token
			var values = [];
			if(!accept(end)){
				do{
					values.push(expression());
				}while(accept(","));
				expect(end);
			}
			return function(scope){
				var results = [];
				for(var i = 0; i < values.length; i++){
					results.push(values[i](scope));
				}
				return results;
			};
		}

		function object(){
			// {name: expression}
			var names = [], values = [], token;
			if(!accept("}")){
				do{
					token = tokens[index];
					if(token && (token.type == "string" || token.type == "number")){
						index++;
						names.push(String(token.value));
					}else{
						names.push(word());
					}
					if(names[names.length - 1] == "__proto__"){
						throw new SyntaxError("Unexpected __proto__ in expression: " + text);
					}
					expect(":");
					values.push(expression());
				}while(accept(","));
				expect("}");
			}
			return function(scope){
				var result = {};
				for(var i = 0; i < names.length; i++){
					result[names[i]] = values[i](scope);
				}
				return result;
			};
		}

		function func(){
			// function(a, b){ return expression; }, the only kind of function that an expression can have
			var names = [], body;
			expect("(");
			if(!accept(")")){
				do{
					names.push(variable());
				}while(accept(","));
				expect(")");
			}
			expect("{");
			if(!acceptWord("return")){
				fail();
			}
			body = expression();
			accept(";");
			expect("}");
			return function(scope){
				return function(){
					// a function that is called without an object has the global object as "this", like in code
					return body(functionScope(names, this === kernel.global && !scope.globals ? undefined : this, arguments, scope));
				};
			};
		}

		function primary(){
			var token = tokens[index], result;
			if(!token){
				fail();
			}
			if(token.type == "string" || token.type == "number"){
				index++;
				return function(){ return token.value; };
			}
			if(accept("(")){
				result = expression();
				expect(")");
				return result;
			}
			if(accept("[")){
				return list("]");
			}
			if(accept("{")){
				return object();
			}
			if(acceptWord("this")){
				return function(scope){ return scope.self; };
			}
			if(acceptWord("function")){
				return func();
			}
			if(token.type == "name" && hasOwn.call(literals, token.text)){
				index++;
				return function(){ return literals[token.text]; };
			}
			var name = variable();
			result = function(scope){
				if(!scope.has(name)){
					throw new ReferenceError(name + " is not defined, in expression: " + text);
				}
				return check(scope.get(name));
			};
			result.variable = name;
			return result;
		}

		function postfix(/*Boolean?*/ isNew){
			// a value, and the properties and calls that follow it
			var target, args;
			if(acceptWord("new")){
				target = construct(postfix(true), accept("(") ? list(")") : null);
			}else{
				target = primary();
			}
			for(;;){
				if(accept(".")){
					target = member(target, word());
				}else if(accept("[")){
					target = member(target, null, expression());
					expect("]");
				}else if(!isNew && accept("(")){
					args = list(")");
					target = call(target, args);
				}else{
					return target;
				}
			}
		}

		function member(target, name, expr){
			var result = function(scope){
				var obj = target(scope);
				return getMember(obj, expr ? expr(scope) : name);
			};
			// for call(), which needs the object too
			result.object = target;
			result.property = expr || function(){ return name; };
			return result;
		}

		function call(target, args){
			return function(scope){
				var self, fn;
				if(target.object){
					self = target.object(scope);
					fn = getMember(self, target.property(scope));
				}else{
					fn = target(scope);
					// like in with(obj){ method(); }
					self = target.variable && scope.owner ? scope.owner(target.variable) : undefined;
				}
				var values = args(scope);
				if(typeof fn != "function"){
					throw new TypeError("Not a function, in expression: " + text);
				}
				return check(Function.prototype.apply.call(fn, self, values));
			};
		}

		function construct(target, args){
			return function(scope){
				var Ctor = target(scope), values = args ? args(scope) : [];
				if(typeof Ctor != "function"){
					throw new TypeError("Not a constructor, in expression: " + text);
				}
				return check(new (Function.prototype.bind.apply(Ctor, [null].concat(values)))());
			};
		}

		function unary(){
			var token = tokens[index], value, operator;
			if(acceptWord("typeof")){
				value = unary();
				return function(scope){
					return value.variable && !scope.has(value.variable) ? "undefined" : typeof value(scope);
				};
			}
			if(token && token.type != "string" && hasOwn.call(unaryOperators, token.text)){
				index++;
				value = unary();
				operator = unaryOperators[token.text];
				return function(scope){ return operator(value(scope)); };
			}
			return postfix();
		}

		function binary(name, left, right){
			if(name == "||"){
				return function(scope){ return left(scope) || right(scope); };
			}
			if(name == "&&"){
				return function(scope){ return left(scope) && right(scope); };
			}
			var operator = operators[name];
			return function(scope){ return operator(left(scope), right(scope)); };
		}

		function operation(minimum){
			var left = unary(), token, level;
			while((token = tokens[index]) && token.type == "op" && hasOwn.call(precedence, token.text) &&
					(level = precedence[token.text]) >= minimum){
				index++;
				left = binary(token.text, left, operation(level + 1));
			}
			return left;
		}

		function expression(){
			var test = operation(1), yes, no;
			if(accept("?")){
				yes = expression();
				expect(":");
				no = expression();
				return function(scope){ return (test(scope) ? yes : no)(scope); };
			}
			return test;
		}

		var result = expression();
		if(index < tokens.length){
			fail();
		}
		return result;
	}

	var globalScope = {
		globals: true,
		has: function(name){ return name in kernel.global; },
		get: function(name){ return kernel.global[name]; }
	};

	function functionScope(names, self, args, parent){
		// summary:
		//		The variables of a function that is being called.
		var values = {};
		for(var i = 0; i < names.length; i++){
			values["$" + names[i]] = args[i];
		}
		values.$arguments = hasOwn.call(values, "$arguments") ? values.$arguments : args;
		return {
			self: self,
			globals: parent.globals,
			has: function(name){ return hasOwn.call(values, "$" + name) || parent.has(name); },
			get: function(name){ return hasOwn.call(values, "$" + name) ? values["$" + name] : parent.get(name); },
			owner: function(name){ return hasOwn.call(values, "$" + name) || !parent.owner ? undefined : parent.owner(name); }
		};
	}

	return {
		// summary:
		//		Evaluates JavaScript expressions without eval() or new Function(), for pages with a Content
		//		Security Policy that doesn't allow 'unsafe-eval'.
		// description:
		//		Supports literals, arrays and objects, variables, properties, calls, new, the operators of
		//		ECMAScript 3 that don't change a variable, and functions that only return an expression:
		//
		//	|	a.price * (1 + taxes[a.country]) > 10 ? 'expensive' : 'cheap'
		//	|	list.join(', ')
		//	|	function(a){ return a.id; }
		//
		//		Statements, assignments, ++ and --, regular expression literals and comments throw a SyntaxError.
		//		Expressions can't get eval() or Function, but they can call other functions, so like
		//		code they have to come from the author of the page. This is not a sandbox.

		toFunction: function(/*String[]*/ args, /*String*/ text){
			// summary:
			//		Returns what new Function(args, "return (" + text + ");") does. The expression can use global
			//		variables, except those declared with let or const.
			var body = parse(text);
			return function(){
				return body(functionScope(args, this, arguments, globalScope));
			};	// Function
		},

		evaluate: function(/*String*/ text, /*Object*/ obj){
			// summary:
			//		Returns what with(obj){ eval(text); } does, where "this" is obj too.
			return parse(text)({
				self: obj,
				globals: true,
				has: function(name){ return name in obj || globalScope.has(name); },
				get: function(name){ return name in obj ? obj[name] : globalScope.get(name); },
				owner: function(name){ return name in obj ? obj : undefined; }
			});	// anything
		},

		evaluateWith: function(/*String*/ text, /*Object*/ variables){
			// summary:
			//		Returns the value of an expression that can only use the own properties of variables,
			//		and no global variables.
			return parse(text)({
				has: function(name){ return hasOwn.call(variables, name); },
				get: function(name){ return variables[name]; }
			});	// anything
		}
	};
});
