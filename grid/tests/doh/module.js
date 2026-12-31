define(["doh/main", "require"], function(doh, require){

	doh.registerUrl("dojox.grid.tests.doh.TreeGridEscape", require.toUrl("./TreeGridEscapeTests.html"), 999999);
	doh.registerUrl("dojox.grid.tests.doh.trustedTypes", require.toUrl("./trustedTypes.html"), 999999);
	doh.registerUrl("dojox.grid.tests.bidi.BidiEditEscape", require.toUrl("../bidi/BidiEditEscapeTests.html"), 999999);
	doh.registerUrl("dojox.grid.tests.bidi.test_styling", require.toUrl("../bidi/test_styling.html"), 999999);
	doh.registerUrl("dojox.grid.tests.bidi.test_treegrid_model", require.toUrl("../bidi/test_treegrid_model.html"), 999999);
});
