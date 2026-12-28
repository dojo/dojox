define(["doh/main", "require"], function(doh, require){

	doh.registerUrl("dojox.grid.tests.doh.TreeGridEscape", require.toUrl("./TreeGridEscapeTests.html"), 999999);
	doh.registerUrl("dojox.grid.tests.bidi.BidiEditEscape", require.toUrl("../bidi/BidiEditEscapeTests.html"), 999999);
});
