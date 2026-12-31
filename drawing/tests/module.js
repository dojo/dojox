define(["doh/main", "require"], function(doh, require){

	doh.registerUrl("dojox.drawing.tests.textFit", require.toUrl("./textFit.html"), 999999);
	doh.registerUrl("dojox.drawing.tests.plugins", require.toUrl("./plugins.html"), 999999);
	doh.registerUrl("dojox.drawing.tests.plugins with a CSP", require.toUrl("./plugins.html?csp"), 999999);
});
