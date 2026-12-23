dojo.provide("dojox.secure.tests.capability");

dojo.require("dojox.secure.capability");

(function(){
	function validate(script, libs, globals){
		dojox.secure.capability.validate(script, libs || [], globals || {});
	}
	function rejected(script, libs, globals){
		return function(t){
			var threw = false;
			try{
				validate(script, libs, globals);
			}catch(e){
				threw = true;
			}
			t.t(threw);
		};
	}
	function accepted(script, libs, globals){
		return function(t){
			validate(script, libs, globals);
		};
	}

	doh.register("dojox.secure.tests.capability.good", [
		{name: "local variable", runTest: accepted("var x = 1; x = x + 2;")},
		{name: "strings with escapes", runTest: accepted("var x = 'a\\'b' + \"c\\\"d\" + 'e\\\\';")},
		{name: "strings containing slashes", runTest: accepted("var x = '/' + \"//\" + '/*';")},
		{name: "division", runTest: accepted("var a = 8; var b = a / 2 / 2; var c = (a + 1) / 3; var d = a / 2;")},
		{name: "division assignment", runTest: accepted("var a = 8; a /= 2;")},
		{name: "division after postfix increment", runTest: accepted("var a = 8; var b = a++ / 2; var c = a--/2;")},
		{name: "division after block comment", runTest: accepted("var a = 8; var b = a /* c */ / 2; var c = (a) /* c */ / 2;")},
		{name: "decrement compared mid-line", runTest: accepted("var a = 8; var b = a-->1;")},
		{name: "html comment tokens in strings", runTest: accepted("var a = '<!-- x'; var b = \"x --> y\"; var c = '`';")},
		{name: "html comment tokens in comments", runTest: accepted("var a = 1; // <!-- x\n/* --> ` */ a = 2;")},
		{name: "json with html comment close in string", runTest: accepted("{\"a\":\"x --> y\"}")},
		{name: "division after control parenthesis group", runTest: accepted("var a = 8; var b = (a + 1) / 3; if(a){ a = (a) / 2; } var c = (b) / 2;", ["Date"])},
		{name: "comments", runTest: accepted("var a = 1; // a comment with a \" quote\n/* block \\ comment */ a = 2;")},
		{name: "safe global", runTest: accepted("element.innerHTML = 'x';", [], {element: 1})},
		{name: "safe library call", runTest: accepted("var d = Date(1);", ["Date"])}
	]);

	doh.register("dojox.secure.tests.capability.bad", [
		{name: "outer reference", runTest: rejected("window.x = 1;")},
		{name: "regexp hides string start", runTest: rejected("/\"/ , (window.__capabilityMarker = 1), /\"/")},
		{name: "regexp after return", runTest: rejected("function f(){return /\"/;}")},
		{name: "regexp after control statement", runTest: rejected("var a = 1; if(a)/\"/ , (window.__capabilityMarker = 1), /\"/")},
		{name: "regexp after block comment", runTest: rejected("var a = 1; a = /* c */ /\"/ , (window.__capabilityMarker = 1), /\"/")},
		{name: "regexp after keyword and no-break space", runTest: rejected("typeof\u00a0/\"/ , (window.__capabilityMarker = 1), /\"/")},
		{name: "regexp after keyword and ideographic space", runTest: rejected("void\u3000/\"/ , (window.__capabilityMarker = 1), /\"/")},
		{name: "regexp after keyword and byte order mark", runTest: rejected("delete\ufeff/\"/ , (window.__capabilityMarker = 1), /\"/")},
		{name: "regexp after throw and en space", runTest: rejected("function f(){throw\u2002/\"/ , (window.__capabilityMarker = 1), /\"/;}")},
		{name: "regexp after return and no-break space", runTest: rejected("function f(){return\u00a0/\"/ , (window.__capabilityMarker = 1), /\"/;}")},
		{name: "regexp after keyword", runTest: rejected("typeof /\"/ , (window.__capabilityMarker = 1), /\"/")},
		{name: "statement after empty block", runTest: rejected("{}window.capabilityMarker = 1")},
		{name: "statement after block", runTest: rejected("var a = 1; if(a){a = 2;}window.capabilityMarker = 1;")},
		{name: "regexp after paren", runTest: rejected("var a = 1; if(a){} (/\"/).test('x');")},
		{name: "regexp hides comment start", runTest: rejected("var a = /\\//, (window.__capabilityMarker = 1), /\\/\\//;")},
		{name: "unicode escaped identifier", runTest: rejected("var a = 1; \\u0077indow.capabilityMarker = 1;")},
		{name: "unicode escaped property", runTest: rejected("var o = {}; o.\\u0063onstructor;")},
		{name: "backslash outside string", runTest: rejected("var a = 1;\\\n window.__capabilityMarker = 1;")},
		{name: "template literal", runTest: rejected("var a = `\"` , (window.__capabilityMarker = 1), `\"`;")},
		{name: "html comment", runTest: rejected("var a = 1 <!-- \"\n (window.__capabilityMarker = 1);\n//\"")},
		{name: "html close comment", runTest: rejected("var a = 1;\n--> \"\n (window.__capabilityMarker = 1);\n//\"")},
		{name: "html close comment after block comment", runTest: rejected("var a = 1 /*\n*/ --> /*\n (window.__capabilityMarker = 1);\n*/")},
		{name: "block comment hidden by html comment", runTest: rejected("var a = 1 <!-- /*\n (window.__capabilityMarker = 1);\n*/")},
		{name: "string indexed constructor", runTest: rejected("var f = function(){}; f['constructor']('window.__capabilityMarker = 1')();")},
		{name: "string indexed __proto__", runTest: rejected("var o = {}; o['__proto__'];")},
		{name: "string indexed prototype", runTest: rejected("var f = function(){}; f['prototype'];")},
		{name: "dotted constructor", runTest: rejected("var f = function(){}; f.constructor('window.__capabilityMarker = 1')();")}
	]);

	doh.register("dojox.secure.tests.capability.execution", [
		{
			name: "validated script that hides code in a regexp does not run",
			runTest: function(t){
				delete window.__capabilityMarker;
				var script = "/\"/ , (window.__capabilityMarker = 1), /\"/";
				try{
					validate(script);
					eval(script);
				}catch(e){}
				t.is("undefined", typeof window.__capabilityMarker);
				delete window.__capabilityMarker;
			}
		},
		{
			name: "validated script that follows an empty block does not run",
			runTest: function(t){
				delete window.capabilityMarker;
				var script = "{}window.capabilityMarker = 1";
				try{
					validate(script);
					eval(script);
				}catch(e){}
				t.is("undefined", typeof window.capabilityMarker);
				delete window.capabilityMarker;
			}
		},
		{
			name: "validated script that uses an escaped identifier does not run",
			runTest: function(t){
				delete window.capabilityMarker;
				var script = "\\u0077indow.capabilityMarker = 1;";
				try{
					validate(script);
					eval(script);
				}catch(e){}
				t.is("undefined", typeof window.capabilityMarker);
				delete window.capabilityMarker;
			}
		}
	]);
})();
