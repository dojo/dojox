define([
	"doh",
	"dojo/_base/window",
	"dojo/Deferred",
	"dojo/dom-construct",
	"dojo/query",
	"dijit/registry",
	"dojo/parser",
	"dojox/mvc/at",
	"dojox/mvc/Generate"
], function(doh, win, Deferred, domConstruct, query, registry, parser, at, Generate){
	// the generated data-dojo-props refer to at() as a global
	window.at = at;

	function generate(model, check){
		// summary:
		//		Generates a view for the given model, and calls check(generate) once the generated widgets are created.
		var dfd = new doh.Deferred(),
		 g = new Generate({children: model}, domConstruct.create("div", null, win.body())),
		 tries = 0;
		g.startup();
		(function poll(){
			if(registry.findWidgets(g.domNode).length || ++tries > 50){
				try{
					check(g);
					dfd.callback(true);
				}catch(e){
					dfd.errback(e);
				}
				g.destroy();
			}else{
				setTimeout(poll, 20);
			}
		})();
		return dfd;
	}

	function firstInputValue(g){
		return registry.getEnclosingWidget(query("input", g.domNode)[0]).get("value");
	}

	doh.register("dojox.mvc.tests.doh.Generate", [
		{
			name: "ordinaryKeys",
			timeout: 5000,
			runTest: function(){
				return generate({First: "a", Second: "b"}, function(g){
					doh.is(2, query("label", g.domNode).length, "One label per property");
					doh.is("First:", query("label", g.domNode)[0].innerHTML);
					doh.is("a", firstInputValue(g), "Bound value is displayed");
				});
			}
		},
		{
			name: "markupInPropertyNameIsText",
			timeout: 5000,
			runTest: function(){
				var key = "<i id='generateMarkupMarker'>x</i>", m = {};
				m[key] = "v";
				return generate(m, function(g){
					doh.f(document.getElementById("generateMarkupMarker"), "Property name must not be parsed as markup");
					doh.is(key + ":", query("label", g.domNode)[0].textContent);
					doh.is("v", firstInputValue(g), "Property with markup characters is still bound");
				});
			}
		},
		{
			name: "quoteInPropertyNameDoesNotEscapePropsString",
			timeout: 5000,
			runTest: function(){
				var key = "a'), name: (window.generateEvalMarker=1), q: at('rel:', 'b", m = {};
				window.generateEvalMarker = 0;
				m[key] = "v";
				return generate(m, function(g){
					doh.is(0, window.generateEvalMarker, "Property name must not be evaluated as code");
					doh.is("v", firstInputValue(g), "Property with quotes is still bound");
				});
			}
		},
		{
			name: "nestedGroupHeading",
			timeout: 5000,
			runTest: function(){
				var key = "g'\"<b id='generateGroupMarker'>", m = {};
				m[key] = {inner: "x"};
				return generate(m, function(g){
					doh.f(document.getElementById("generateGroupMarker"), "Group heading must not be parsed as markup");
					doh.is(key, query(".generate-heading", g.domNode)[0].textContent);
					doh.is("x", firstInputValue(g), "Nested property is bound");
				});
			}
		}
	]);
});
