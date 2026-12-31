dojo.provide("dojox.html.tests.sanitizeHref");
dojo.require("dojox.html.sanitizeHref");

doh.register("dojox.html.tests.sanitizeHref", [
	function executableSchemesAreDropped(t){
		dojo.forEach([
			"javascript:void(0)",
			"JavaScript:void(0)",
			"  javascript:void(0)",
			"\u0001java\tscr\nipt\r:void(0)",
			"vbscript:x",
			"data:text/html,x",
			"data:text/html;charset=utf-8,x",
			"DATA:Text/HTML;base64,eA=="
		], function(href){
			t.is("", dojox.html.sanitizeHref(href), href);
		});
	},
	function otherValuesAreKept(t){
		dojo.forEach([
			"https://example.com/?a=javascript:b#c",
			"//example.com/",
			"/relative path",
			"javascript.html",
			"./javascript:x",
			"#view1",
			"tel:+123",
			"mailto:ann@example.com",
			"data:image/png;base64,eA==",
			"",
			null,
			undefined
		], function(href){
			t.t(href === dojox.html.sanitizeHref(href), href);
		});
	}
]);
