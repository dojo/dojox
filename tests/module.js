define(["doh/main", "require"], function(doh, require){
	// Tests that cover several folders of dojox
	doh.registerUrl("dojox.tests.trustedTypes", require.toUrl("./trustedTypes.html"), 999999);
});
